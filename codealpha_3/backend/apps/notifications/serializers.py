"""
Notification serializers.
"""
from rest_framework import serializers
from .models import Notification
from apps.users.serializers import UserMiniSerializer


class NotificationSerializer(serializers.ModelSerializer):
    sender = UserMiniSerializer(read_only=True)

    class Meta:
        model = Notification
        fields = [
            'id', 'sender', 'notification_type', 'title',
            'message', 'data', 'is_read', 'created_at'
        ]
        read_only_fields = ['id', 'sender', 'notification_type', 'title', 'message', 'data', 'created_at']
