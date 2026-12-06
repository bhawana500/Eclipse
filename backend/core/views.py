from django.http import JsonResponse

from rest_framework import status
from rest_framework.permissions import (
    IsAuthenticated,
)
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Project, Task
from .serializers import (
    ProjectSerializer,
    TaskSerializer,
)


def health_check(request):
    return JsonResponse({
        "status": "ok",
        "message": "backend is running"
    })


class ProjectListAPIView(APIView):
    """GET a list of my projects, or POST a new one."""

    permission_classes = (
        IsAuthenticated,
    )

    serializer_class = ProjectSerializer

    def get(self, request, *args, **kwargs):
        # filter by owner so a user never sees someone else's projects
        projects = Project.objects.filter(
            owner=request.user,
        )

        serializer = self.serializer_class(
            projects,
            many=True,
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )

    def post(self, request, *args, **kwargs):
        serializer = self.serializer_class(
            data=request.data,
        )

        serializer.is_valid(
            raise_exception=True,
        )

        # owner comes from the token, never from the request body
        serializer.save(
            owner=request.user,
        )

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED,
        )


class ProjectDetailAPIView(APIView):
    """GET one project with its tasks, PATCH its details, or DELETE it."""

    permission_classes = (
        IsAuthenticated,
    )

    serializer_class = ProjectSerializer

    # small helper so get(), patch(), and delete() do not repeat the lookup
    def get_project(self, pk, user):
        return Project.objects.filter(
            pk=pk,
            owner=user,
        ).first()

    def get(self, request, pk, *args, **kwargs):
        project = self.get_project(pk, request.user)

        if project is None:
            return Response(
                {
                    "detail": "Project not found."
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = self.serializer_class(project)

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )

    def patch(self, request, pk, *args, **kwargs):
        project = self.get_project(pk, request.user)

        if project is None:
            return Response(
                {
                    "detail": "Project not found."
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = self.serializer_class(
            project,
            data=request.data,
            partial=True,
        )

        serializer.is_valid(
            raise_exception=True,
        )

        serializer.save()

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )

    def delete(self, request, pk, *args, **kwargs):
        project = self.get_project(pk, request.user)

        if project is None:
            return Response(
                {
                    "detail": "Project not found."
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        # deleting a project deletes its tasks too (on_delete=CASCADE)
        project.delete()

        return Response(
            {
                "message": "Project deleted."
            },
            status=status.HTTP_200_OK,
        )


class TaskListAPIView(APIView):
    """POST a new task into one of my projects."""

    permission_classes = (
        IsAuthenticated,
    )

    serializer_class = TaskSerializer

    def post(self, request, *args, **kwargs):
        serializer = self.serializer_class(
            data=request.data,
        )

        serializer.is_valid(
            raise_exception=True,
        )

        project = serializer.validated_data["project"]

        # stop a user adding a task to a project they do not own
        if project.owner != request.user:
            return Response(
                {
                    "project": "Project not found."
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer.save()

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED,
        )


class TaskDetailAPIView(APIView):
    """PATCH a task's status, or DELETE the task."""

    permission_classes = (
        IsAuthenticated,
    )

    serializer_class = TaskSerializer

    def get_task(self, pk, user):
        # project__owner follows the ForeignKey to check the project's owner
        return Task.objects.filter(
            pk=pk,
            project__owner=user,
        ).first()

    def patch(self, request, pk, *args, **kwargs):
        task = self.get_task(pk, request.user)

        if task is None:
            return Response(
                {
                    "detail": "Task not found."
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        # partial=True means only the sent fields are updated
        serializer = self.serializer_class(
            task,
            data=request.data,
            partial=True,
        )

        serializer.is_valid(
            raise_exception=True,
        )

        serializer.save()

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )

    def delete(self, request, pk, *args, **kwargs):
        task = self.get_task(pk, request.user)

        if task is None:
            return Response(
                {
                    "detail": "Task not found."
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        task.delete()

        return Response(
            {
                "message": "Task deleted."
            },
            status=status.HTTP_200_OK,
        )
