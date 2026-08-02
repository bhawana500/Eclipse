from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import User

#UserAdmin is Django's built-in admin class for managing User models in the Django Admin panel.

@admin.register(User)
class CustomUserAdmin(UserAdmin):
    model = User

    list_display = (
        "id",
        "email",
        "username",
        "is_staff",
        "is_active",
    )

    ordering = (
        "id",
    )

    fieldsets = UserAdmin.fieldsets + (
        (
            "Additional Info",
            {
                "fields": (),
            },
        ),
    )
    
    
    
    
    
