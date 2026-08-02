from rest_framework_simplejwt.views import TokenRefreshView


class RefreshTokenAPIView(TokenRefreshView):
    """
    Generates a new access token
    using a valid refresh token.
    """

    pass