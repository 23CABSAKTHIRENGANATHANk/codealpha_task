"""
Project serializers.
"""
from rest_framework import serializers
from .models import Project, ProjectMember
from apps.users.serializers import UserMiniSerializer


class ProjectMemberSerializer(serializers.ModelSerializer):
    user = UserMiniSerializer(read_only=True)
    invited_by = UserMiniSerializer(read_only=True)

    class Meta:
        model = ProjectMember
        fields = ['id', 'user', 'role', 'invited_by', 'joined_at']


class ProjectSerializer(serializers.ModelSerializer):
    owner = UserMiniSerializer(read_only=True)
    members = ProjectMemberSerializer(many=True, read_only=True)
    member_count = serializers.ReadOnlyField()
    task_count = serializers.ReadOnlyField()

    class Meta:
        model = Project
        fields = [
            'id', 'title', 'description', 'owner', 'status',
            'color', 'icon', 'members', 'member_count', 'task_count',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'owner', 'created_at', 'updated_at']

    def create(self, validated_data):
        request = self.context['request']
        project = Project.objects.create(owner=request.user, **validated_data)
        # Auto-add owner as admin member
        ProjectMember.objects.create(
            project=project,
            user=request.user,
            role='admin',
            invited_by=request.user
        )
        # Create default board with columns
        from apps.tasks.models import Board, Column
        board = Board.objects.create(project=project)
        default_columns = [
            {'title': 'To Do', 'color': '#64748b', 'order': 0},
            {'title': 'In Progress', 'color': '#6366f1', 'order': 1},
            {'title': 'Review', 'color': '#f59e0b', 'order': 2},
            {'title': 'Done', 'color': '#10b981', 'order': 3},
        ]
        for col_data in default_columns:
            Column.objects.create(board=board, **col_data)
        return project


class ProjectCreateUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Project
        fields = ['title', 'description', 'status', 'color', 'icon']


class InviteMemberSerializer(serializers.Serializer):
    email = serializers.EmailField(required=True)
    role = serializers.ChoiceField(choices=['manager', 'member'], default='member')


class UpdateMemberRoleSerializer(serializers.Serializer):
    role = serializers.ChoiceField(choices=['admin', 'manager', 'member'], required=True)
