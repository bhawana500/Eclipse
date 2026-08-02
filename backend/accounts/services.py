from django.conf import settings
from django.core.mail import send_mail


def send_password_reset_email(*, recipient: str, reset_url: str,):
    subject = "Reset Your Password"

    message = (
        "Hello,\n\n"
        "We received a request to reset your password.\n\n"
        "Click the link below to reset it:\n\n"
        f"{reset_url}\n\n"
        "If you didn't request this, you can safely ignore this email."
    )

    send_mail(
        subject=subject,
        message=message,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[recipient],
        fail_silently=False,
    )