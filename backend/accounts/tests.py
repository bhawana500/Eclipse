from django.contrib.auth import get_user_model

from rest_framework.test import APITestCase

User = get_user_model()


class RegisterTests(APITestCase):

    def test_register_new_user(self):
        response = self.client.post(
            "/api/auth/register/",
            {
                "email": "new@test.com",
                "username": "newuser",
                "first_name": "New",
                "last_name": "User",
                "password": "Passw0rd1",
                "confirm_password": "Passw0rd1",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(User.objects.count(), 1)

    def test_password_is_saved_hashed(self):
        self.client.post(
            "/api/auth/register/",
            {
                "email": "new@test.com",
                "username": "newuser",
                "password": "Passw0rd1",
                "confirm_password": "Passw0rd1",
            },
            format="json",
        )

        user = User.objects.get(email="new@test.com")

        # the raw password must never be stored
        self.assertNotEqual(user.password, "Passw0rd1")
        self.assertTrue(user.check_password("Passw0rd1"))

    def test_passwords_must_match(self):
        response = self.client.post(
            "/api/auth/register/",
            {
                "email": "new@test.com",
                "username": "newuser",
                "password": "Passw0rd1",
                "confirm_password": "Different1",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 400)

    def test_weak_password_is_rejected(self):
        response = self.client.post(
            "/api/auth/register/",
            {
                "email": "new@test.com",
                "username": "newuser",
                "password": "alllowercase",
                "confirm_password": "alllowercase",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 400)

    def test_email_must_be_unique(self):
        User.objects.create_user(
            email="new@test.com",
            username="someone",
            password="Passw0rd1",
        )

        response = self.client.post(
            "/api/auth/register/",
            {
                "email": "new@test.com",
                "username": "newuser",
                "password": "Passw0rd1",
                "confirm_password": "Passw0rd1",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 400)


class LoginTests(APITestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            email="me@test.com",
            username="me",
            password="Passw0rd1",
        )

    def test_login_gives_tokens(self):
        response = self.client.post(
            "/api/auth/login/",
            {
                "email": "me@test.com",
                "password": "Passw0rd1",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 200)
        self.assertIn("access", response.data["tokens"])
        self.assertIn("refresh", response.data["tokens"])

    def test_email_is_not_case_sensitive(self):
        response = self.client.post(
            "/api/auth/login/",
            {
                "email": "ME@test.com",
                "password": "Passw0rd1",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 200)

    def test_wrong_password_fails(self):
        response = self.client.post(
            "/api/auth/login/",
            {
                "email": "me@test.com",
                "password": "WrongPass1",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 400)


class MeTests(APITestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            email="me@test.com",
            username="me",
            password="Passw0rd1",
        )

    def test_me_needs_a_token(self):
        response = self.client.get("/api/auth/me/")

        self.assertEqual(response.status_code, 401)

    def test_me_returns_my_details(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.get("/api/auth/me/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["email"], "me@test.com")


class ChangePasswordTests(APITestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            email="me@test.com",
            username="me",
            password="Passw0rd1",
        )

        self.client.force_authenticate(user=self.user)

    def test_change_password(self):
        response = self.client.post(
            "/api/auth/change-password/",
            {
                "current_password": "Passw0rd1",
                "new_password": "Brandnew1",
                "confirm_password": "Brandnew1",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 200)

        self.user.refresh_from_db()

        self.assertTrue(self.user.check_password("Brandnew1"))

    def test_wrong_current_password_fails(self):
        response = self.client.post(
            "/api/auth/change-password/",
            {
                "current_password": "NotMyPassword1",
                "new_password": "Brandnew1",
                "confirm_password": "Brandnew1",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 400)


class TokenTests(APITestCase):

    def setUp(self):
        User.objects.create_user(
            email="me@test.com",
            username="me",
            password="Passw0rd1",
        )

        login = self.client.post(
            "/api/auth/login/",
            {
                "email": "me@test.com",
                "password": "Passw0rd1",
            },
            format="json",
        )

        self.refresh = login.data["tokens"]["refresh"]

    def test_refresh_gives_a_new_access_token(self):
        response = self.client.post(
            "/api/auth/token/refresh/",
            {"refresh": self.refresh},
            format="json",
        )

        self.assertEqual(response.status_code, 200)
        self.assertIn("access", response.data)

    def test_old_refresh_token_stops_working(self):
        # settings have ROTATE_REFRESH_TOKENS and BLACKLIST_AFTER_ROTATION on,
        # so using the same refresh token twice must fail
        self.client.post(
            "/api/auth/token/refresh/",
            {"refresh": self.refresh},
            format="json",
        )

        response = self.client.post(
            "/api/auth/token/refresh/",
            {"refresh": self.refresh},
            format="json",
        )

        self.assertEqual(response.status_code, 401)

    def test_logout_blocks_the_refresh_token(self):
        response = self.client.post(
            "/api/auth/logout/",
            {"refresh": self.refresh},
            format="json",
        )

        self.assertEqual(response.status_code, 200)

        reuse = self.client.post(
            "/api/auth/token/refresh/",
            {"refresh": self.refresh},
            format="json",
        )

        self.assertEqual(reuse.status_code, 401)
