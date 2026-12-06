# Python Object  ←→  Serializer  ←→  JSON
import binascii
from django.contrib.auth import (
    authenticate,
    get_user_model,
)
from django.contrib.auth.tokens import (
    PasswordResetTokenGenerator,
)

from django.utils.encoding import (
    force_bytes,
    force_str,
)

from django.utils.http import (
    urlsafe_base64_decode,
    urlsafe_base64_encode,
)
from django.utils.translation import gettext_lazy as _

from django.db import transaction
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework import serializers

from .validators import (
    validate_password_strength,
    validate_user_email,
)



User = get_user_model()


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
    )

    confirm_password = serializers.CharField(
        write_only=True,
    )
    
# Meta: Configuration for this serializer.
    class Meta:
        model = User

        fields = (
            "email",
            "username",
            "first_name",
            "last_name",
            "password",
            "confirm_password",
        )
        
    def validate_email(self, value):
        value = User.objects.normalize_email(value).strip()

        validate_user_email(value)

        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                "Email already exists."
            )

        return value


    def validate_username(self, value):
        value = value.strip()

        if User.objects.filter(username__iexact=value).exists():
            raise serializers.ValidationError(
                "Username already exists."
            )

        return value
    

    def validate_password(self, value):
        validate_password_strength(value)
        return value
# attrs contains all validated fields
    def validate(self, attrs):
        if attrs["password"] != attrs["confirm_password"]:
            raise serializers.ValidationError(
                {
                    "confirm_password":
                    "Passwords do not match."
                }
            )

        return attrs
    
    
# DRF automatically calls this after all validations pass.
    @transaction.atomic
    def create(self, validated_data):
        validated_data.pop("confirm_password")

        password = validated_data.pop("password")

        user = User.objects.create_user(
            password=password,
            **validated_data,
        )

        return user
    
    
class LoginSerializer(serializers.Serializer):
    
    email = serializers.EmailField(
        required=True,
    )

    password = serializers.CharField(
        write_only=True,
        required=True,
    )

    def validate(self, attrs):
        email = User.objects.normalize_email(
            attrs.get("email", "")  #dictionary.get(key, default_value) if key does not exist give ""
        ).strip()

        password = attrs.get("password")

        # normalize_email() only lowercases the domain, and authenticate()
        # matches USERNAME_FIELD exactly, so resolve the stored spelling
        # first. Registration already checks email__iexact, so login has to
        # be case-insensitive too or the two disagree.
        stored_email = (
            User.objects
            .filter(email__iexact=email)
            .values_list("email", flat=True)
            .first()
        )

# Checks Database
# After auth user is now the whole user object not the user it came from frontend
        user = authenticate(
            username=stored_email or email,
            password=password,
        )

        if user is None:
            raise serializers.ValidationError(
                {
                    "detail": "Invalid email or password."
                }
            )

        if not user.is_active:
            raise serializers.ValidationError(
                {
                    "detail": "User account is disabled."
                }
            )

        attrs["user"] = user

        return attrs
    
    
    
class LogoutSerializer(serializers.Serializer):
    refresh = serializers.CharField(
        required=True,
        write_only=True,
    )

    default_error_messages = {
        "bad_token": "Invalid or expired refresh token.",
    }

    def validate(self, attrs):
        self.refresh_token = attrs.get("refresh")

        return attrs

    def save(self, **kwargs):
        try:
            token = RefreshToken(self.refresh_token)
            token.blacklist()
        except Exception:
            self.fail("bad_token")
            
            
            
class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User

        fields = (
            "id",
            "email",
            "username",
            "first_name",
            "last_name",
            "date_joined",
        )

        read_only_fields = fields
        
        
class ChangePasswordSerializer(serializers.Serializer):
    current_password = serializers.CharField(
        write_only=True,
        required=True,
    )

    new_password = serializers.CharField(
        write_only=True,
        required=True,
    )

    confirm_password = serializers.CharField(
        write_only=True,
        required=True,
    )

    def validate_new_password(self, value):
        validate_password_strength(value)
        return value

    def validate(self, attrs):
        user = self.context["request"].user

        if not user.check_password(attrs["current_password"]):
            raise serializers.ValidationError(
                {
                    "current_password":
                    "Current password is incorrect."
                }
            )

        if attrs["new_password"] != attrs["confirm_password"]:
            raise serializers.ValidationError(
                {
                    "confirm_password":
                    "Passwords do not match."
                }
            )

        if attrs["current_password"] == attrs["new_password"]:
            raise serializers.ValidationError(
                {
                    "new_password":
                    "New password must be different from current password."
                }
            )

        return attrs

    def save(self, **kwargs):
        user = self.context["request"].user

        user.set_password(
            self.validated_data["new_password"]
        )

        user.save(
            update_fields=["password"]
        )

        return user
    
    
class ForgotPasswordSerializer(serializers.Serializer):
    email = serializers.EmailField()

    def validate_email(self, value):
        value = User.objects.normalize_email(
            value
        ).strip()

        try:
            self.user = User.objects.get(
                email__iexact=value    #__iexact → case-insensitive exact match.
            )
        except User.DoesNotExist:
            raise serializers.ValidationError(
                "No account found with this email."
            )

        return value

    def save(self, **kwargs):
        uid = urlsafe_base64_encode(
            force_bytes(self.user.pk)
        )

        token = PasswordResetTokenGenerator().make_token(
            self.user
        )

        return {
            "user": self.user,
            "uid": uid,
            "token": token,
            
        }
        
        
        
        
class ResetPasswordSerializer(serializers.Serializer):
    uid = serializers.CharField()
    token = serializers.CharField()

    new_password = serializers.CharField(
        write_only=True,
    )

    confirm_password = serializers.CharField(
        write_only=True,
    )

    def validate_new_password(self, value):
        validate_password_strength(value)
        return value

    def validate(self, attrs):
        try:
            uid = force_str(
                urlsafe_base64_decode(attrs["uid"])
            )

            user = User.objects.get(pk=uid)

        except (
            TypeError,
            ValueError,
            OverflowError,
            binascii.Error,
            User.DoesNotExist,
        ):
            raise serializers.ValidationError(
                {
                    "uid": _("Invalid reset link.")
                }
            )

        token_generator = PasswordResetTokenGenerator()

        if not token_generator.check_token(
            user,
            attrs["token"],
        ):
            raise serializers.ValidationError(
                {
                    "token": _("Invalid or expired token.")
                }
            )

        if (
            attrs["new_password"] != attrs["confirm_password"]
        ):
            raise serializers.ValidationError(
                {
                    "confirm_password":
                    _("Passwords do not match.")
                }
            )

        self.user = user

        return attrs

    def save(self, **kwargs):
        self.user.set_password(
            self.validated_data["new_password"]
        )

        self.user.save(
            update_fields=["password"]
        )

        return self.user