"""
Utility to broadcast WebSocket messages to project channels.
"""
from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer
import json


def broadcast_to_project(project_id: str, message: dict):
    """Broadcast a message to all users connected to a project board."""
    channel_layer = get_channel_layer()
    if channel_layer is None:
        return
    group_name = f'project_{project_id}'
    try:
        async_to_sync(channel_layer.group_send)(
            group_name,
            {
                'type': message['type'].replace('_', '.').replace('.', '_'),
                **message
            }
        )
    except Exception:
        pass  # Fail silently if Redis is not available


def send_notification_to_user(user_id: str, notification_data: dict):
    """Send a notification to a specific user's WebSocket channel."""
    channel_layer = get_channel_layer()
    if channel_layer is None:
        return
    group_name = f'notifications_{user_id}'
    try:
        async_to_sync(channel_layer.group_send)(
            group_name,
            {
                'type': 'notification_message',
                'notification': notification_data
            }
        )
    except Exception:
        pass
