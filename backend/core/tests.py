from django.contrib.auth import get_user_model

from rest_framework.test import APITestCase

from .models import Project, Task

User = get_user_model()


class ProjectTests(APITestCase):

    def setUp(self):
        # runs before every test
        self.user = User.objects.create_user(
            email="me@test.com",
            username="me",
            password="Passw0rd1",
        )

        self.other = User.objects.create_user(
            email="other@test.com",
            username="other",
            password="Passw0rd1",
        )

        # log in as self.user for every test
        self.client.force_authenticate(user=self.user)

    def test_login_required(self):
        self.client.force_authenticate(user=None)

        response = self.client.get("/api/projects/")

        self.assertEqual(response.status_code, 401)

    def test_create_project(self):
        response = self.client.post(
            "/api/projects/",
            {"name": "College project"},
            format="json",
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(Project.objects.count(), 1)

        # the owner should be the logged in user
        self.assertEqual(
            Project.objects.first().owner,
            self.user,
        )

    def test_list_shows_only_my_projects(self):
        Project.objects.create(owner=self.user, name="Mine")
        Project.objects.create(owner=self.other, name="Theirs")

        response = self.client.get("/api/projects/")

        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]["name"], "Mine")

    def test_cannot_open_someone_elses_project(self):
        project = Project.objects.create(
            owner=self.other,
            name="Theirs",
        )

        response = self.client.get(f"/api/projects/{project.id}/")

        self.assertEqual(response.status_code, 404)

    def test_delete_project(self):
        project = Project.objects.create(
            owner=self.user,
            name="Mine",
        )

        response = self.client.delete(f"/api/projects/{project.id}/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(Project.objects.count(), 0)

    def test_project_shows_task_counts(self):
        project = Project.objects.create(
            owner=self.user,
            name="Mine",
        )

        Task.objects.create(project=project, title="One")
        Task.objects.create(
            project=project,
            title="Two",
            status="done",
        )
        Task.objects.create(
            project=project,
            title="Three",
            status="in_review",
        )

        response = self.client.get("/api/projects/")

        self.assertEqual(response.data[0]["task_count"], 3)
        self.assertEqual(response.data[0]["done_count"], 1)
        self.assertEqual(
            response.data[0]["status_counts"],
            {
                "backlog": 0,
                "todo": 1,
                "in_progress": 0,
                "in_review": 1,
                "done": 1,
            },
        )

    def test_update_project(self):
        project = Project.objects.create(
            owner=self.user,
            name="Old Name",
        )

        response = self.client.patch(
            f"/api/projects/{project.id}/",
            {"name": "New Name", "description": "Updated description"},
            format="json",
        )

        self.assertEqual(response.status_code, 200)
        project.refresh_from_db()
        self.assertEqual(project.name, "New Name")
        self.assertEqual(project.description, "Updated description")


class TaskTests(APITestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            email="me@test.com",
            username="me",
            password="Passw0rd1",
        )

        self.other = User.objects.create_user(
            email="other@test.com",
            username="other",
            password="Passw0rd1",
        )

        self.project = Project.objects.create(
            owner=self.user,
            name="Mine",
        )

        self.client.force_authenticate(user=self.user)

    def test_create_task(self):
        response = self.client.post(
            "/api/tasks/",
            {
                "project": self.project.id,
                "title": "Write report",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 201)

        # new tasks start as todo with medium priority
        self.assertEqual(response.data["status"], "todo")
        self.assertEqual(response.data["priority"], "medium")

    def test_create_task_with_board_fields(self):
        response = self.client.post(
            "/api/tasks/",
            {
                "project": self.project.id,
                "title": "Implement Kanban board",
                "description": "Support backlog, review, and priorities",
                "status": "in_review",
                "priority": "high",
                "label": "Frontend",
                "due_date": "2026-12-20",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["status"], "in_review")
        self.assertEqual(response.data["priority"], "high")
        self.assertEqual(response.data["label"], "Frontend")
        self.assertEqual(response.data["due_date"], "2026-12-20")

    def test_cannot_add_task_to_someone_elses_project(self):
        their_project = Project.objects.create(
            owner=self.other,
            name="Theirs",
        )

        response = self.client.post(
            "/api/tasks/",
            {
                "project": their_project.id,
                "title": "Sneaky",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(Task.objects.count(), 0)

    def test_mark_task_done(self):
        task = Task.objects.create(
            project=self.project,
            title="Write report",
        )

        response = self.client.patch(
            f"/api/tasks/{task.id}/",
            {"status": "done"},
            format="json",
        )

        self.assertEqual(response.status_code, 200)

        # reload the row from the database
        task.refresh_from_db()

        self.assertEqual(task.status, "done")

    def test_delete_task(self):
        task = Task.objects.create(
            project=self.project,
            title="Write report",
        )

        response = self.client.delete(f"/api/tasks/{task.id}/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(Task.objects.count(), 0)
