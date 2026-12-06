from django.urls import path

from .views import (
    health_check,
    ProjectDetailAPIView,
    ProjectListAPIView,
    TaskDetailAPIView,
    TaskListAPIView,
)


app_name = "core"

urlpatterns = [
    path(
        "health/",
        health_check,
        name="health",
    ),
    path(
        "projects/",
        ProjectListAPIView.as_view(),
        name="project_list",
    ),
    # <int:pk> captures the id from the url and passes it to the view
    path(
        "projects/<int:pk>/",
        ProjectDetailAPIView.as_view(),
        name="project_detail",
    ),
    path(
        "tasks/",
        TaskListAPIView.as_view(),
        name="task_list",
    ),
    path(
        "tasks/<int:pk>/",
        TaskDetailAPIView.as_view(),
        name="task_detail",
    ),
]
