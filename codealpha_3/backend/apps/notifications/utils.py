"""
Notification utility functions.
"""
from .models import Notification
from apps.websockets.utils import send_notification_to_user
from apps.notifications.serializers import NotificationSerializer


def create_notification(recipient, sender, notification_type, title, message, data=None):
    """Create a notification and push via WebSocket."""
    notification = Notification.objects.create(
        recipient=recipient,
        sender=sender,
        notification_type=notification_type,
        title=title,
        message=message,
        data=data or {}
    )
    # Push real-time notification
    send_notification_to_user(
        str(recipient.id),
        NotificationSerializer(notification).data
    )
    return notification
