# Python Object  ←→  Serializer  ←→  JSON
from rest_framework import serializers

from .models import Project, Task


class TaskSerializer(serializers.ModelSerializer):

    class Meta:
        model = Task

        fields = (
            "id",
            "project",
            "title",
            "description",
            "status",
            "priority",
            "label",
            "due_date",
            "created_at",
        )

        read_only_fields = (
            "id",
            "created_at",
        )


class ProjectSerializer(serializers.ModelSerializer):
    # nested tasks of this project (read only, tasks are created separately)
    tasks = TaskSerializer(
        many=True,
        read_only=True,
    )

    # SerializerMethodField = a field that is not on the model,
    # its value comes from the get_<field_name> method below
    task_count = serializers.SerializerMethodField()

    done_count = serializers.SerializerMethodField()

    status_counts = serializers.SerializerMethodField()

    class Meta:
        model = Project

        fields = (
            "id",
            "name",
            "description",
            "created_at",
            "tasks",
            "task_count",
            "done_count",
            "status_counts",
        )

        read_only_fields = (
            "id",
            "created_at",
        )

    # obj is the Project being serialized
    def get_task_count(self, obj):
        return obj.tasks.count()

    def get_done_count(self, obj):
        return obj.tasks.filter(status="done").count()

    def get_status_counts(self, obj):
        counts = {
            "backlog": 0,
            "todo": 0,
            "in_progress": 0,
            "in_review": 0,
            "done": 0,
        }
        for status_val in obj.tasks.values_list("status", flat=True):
            if status_val in counts:
                counts[status_val] += 1
        return counts
