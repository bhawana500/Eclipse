from django.conf import settings
from django.db import models


# the five workflow states a task can be in (GitHub Projects style)
STATUS_CHOICES = (
    ("backlog", "Backlog"),
    ("todo", "Todo"),
    ("in_progress", "In progress"),
    ("in_review", "In review"),
    ("done", "Done"),
)

PRIORITY_CHOICES = (
    ("low", "Low"),
    ("medium", "Medium"),
    ("high", "High"),
    ("urgent", "Urgent"),
)


class Project(models.Model):
    # ForeignKey = many projects belong to one user
    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="projects",
    )

    name = models.CharField(
        max_length=200,
    )

    description = models.TextField(
        blank=True,
    )

    # auto_now_add sets the time once when the row is created
    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    class Meta:
        # minus sign = newest project first
        ordering = ["-created_at"]

    def __str__(self):
        return self.name


class Task(models.Model):
    # many tasks belong to one project
    project = models.ForeignKey(
        Project,
        on_delete=models.CASCADE,
        related_name="tasks",
    )

    title = models.CharField(
        max_length=200,
    )

    description = models.TextField(
        blank=True,
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="todo",
    )

    priority = models.CharField(
        max_length=20,
        choices=PRIORITY_CHOICES,
        default="medium",
    )

    label = models.CharField(
        max_length=32,
        blank=True,
        default="",
    )

    due_date = models.DateField(
        null=True,
        blank=True,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    class Meta:
        # oldest task first, so the list does not jump around
        ordering = ["created_at"]

    def __str__(self):
        return self.title
