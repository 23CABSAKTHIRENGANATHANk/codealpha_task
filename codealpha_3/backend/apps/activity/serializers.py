"""
Activity log serializer.
"""
from rest_framework import serializers
from .models import ActivityLog
from apps.users.serializers import UserMiniSerializer


class ActivityLogSerializer(serializers.ModelSerializer):
    actor = UserMiniSerializer(read_only=True)

    class Meta:
        model = ActivityLog
        fields = ['id', 'action', 'description', 'actor', 'metadata', 'created_at']
        read_only_fields = fields
