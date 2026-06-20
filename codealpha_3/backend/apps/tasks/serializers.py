"""
Task, Board, Column, and Attachment serializers.
"""
from rest_framework import serializers
from .models import Task, Board, Column, Attachment
from apps.users.serializers import UserMiniSerializer


class AttachmentSerializer(serializers.ModelSerializer):
    uploaded_by = UserMiniSerializer(read_only=True)

    class Meta:
        model = Attachment
        fields = ['id', 'file_url', 'file_name', 'file_type', 'file_size', 'uploaded_by', 'created_at']
        read_only_fields = ['id', 'uploaded_by', 'created_at']


class TaskSerializer(serializers.ModelSerializer):
    assignee = UserMiniSerializer(read_only=True)
    created_by = UserMiniSerializer(read_only=True)
    assignee_id = serializers.UUIDField(write_only=True, required=False, allow_null=True)
    attachments = AttachmentSerializer(many=True, read_only=True)
    comment_count = serializers.ReadOnlyField()
    attachment_count = serializers.ReadOnlyField()

    class Meta:
        model = Task
        fields = [
            'id', 'column', 'project', 'title', 'description',
            'priority', 'status', 'assignee', 'assignee_id',
            'created_by', 'due_date', 'order', 'labels', 'tags',
            'attachments', 'comment_count', 'attachment_count',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'project', 'created_by', 'created_at', 'updated_at']

    def to_internal_value(self, data):
        if isinstance(data, dict):
            data = data.copy()
            if 'due_date' in data and data['due_date'] == '':
                data['due_date'] = None
        return super().to_internal_value(data)

    def update(self, instance, validated_data):
        assignee_id = validated_data.pop('assignee_id', ...)
        if assignee_id is not ...:
            from django.contrib.auth import get_user_model
            User = get_user_model()
            if assignee_id is None:
                instance.assignee = None
            else:
                try:
                    instance.assignee = User.objects.get(id=assignee_id)
                except User.DoesNotExist:
                    pass
        return super().update(instance, validated_data)


class TaskCreateSerializer(serializers.ModelSerializer):
    assignee_id = serializers.UUIDField(required=False, allow_null=True)

    class Meta:
        model = Task
        fields = ['column', 'title', 'description', 'priority', 'due_date', 'labels', 'tags', 'assignee_id']

    def to_internal_value(self, data):
        if isinstance(data, dict):
            data = data.copy()
            if 'due_date' in data and data['due_date'] == '':
                data['due_date'] = None
        return super().to_internal_value(data)


class TaskMoveSerializer(serializers.Serializer):
    column_id = serializers.UUIDField(required=True)
    order = serializers.IntegerField(required=True)


class TaskReorderSerializer(serializers.Serializer):
    tasks = serializers.ListField(
        child=serializers.DictField(child=serializers.UUIDField())
    )


class ColumnSerializer(serializers.ModelSerializer):
    tasks = TaskSerializer(many=True, read_only=True)
    task_count = serializers.SerializerMethodField()

    class Meta:
        model = Column
        fields = ['id', 'title', 'order', 'color', 'tasks', 'task_count', 'created_at']
        read_only_fields = ['id', 'created_at']

    def get_task_count(self, obj):
        return obj.tasks.count()


class BoardSerializer(serializers.ModelSerializer):
    columns = ColumnSerializer(many=True, read_only=True)

    class Meta:
        model = Board
        fields = ['id', 'project', 'columns', 'created_at']
        read_only_fields = ['id', 'project', 'created_at']


class ColumnReorderSerializer(serializers.Serializer):
    columns = serializers.ListField(
        child=serializers.DictField()
    )


class AttachmentUploadSerializer(serializers.ModelSerializer):
    class Meta:
        model = Attachment
        fields = ['file_url', 'file_name', 'file_type', 'file_size', 'public_id']
