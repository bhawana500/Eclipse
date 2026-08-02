from django.core.exceptions import ValidationError
from django.core.validators import validate_email
import re


def validate_user_email(email):
    try:
        validate_email(email)
    except ValidationError:
        raise ValidationError("Enter a valid email address.")


def validate_password_strength(password):
    if len(password) < 8:
        raise ValidationError(
            "Password must be at least 8 characters long."
        )
# r means "raw string"—it tells Python to treat backslashes (\) literally instead of interpreting them as escape characters.
    if not re.search(r"[A-Z]", password):
        raise ValidationError(
            "Password must contain at least one uppercase letter."
        )

    if not re.search(r"[a-z]", password):
        raise ValidationError(
            "Password must contain at least one lowercase letter."
        )

    if not re.search(r"\d", password):
        raise ValidationError(
            "Password must contain at least one number."
        )