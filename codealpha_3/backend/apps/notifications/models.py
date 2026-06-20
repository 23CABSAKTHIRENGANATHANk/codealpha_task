"""
Notification model.
"""
import uuid
from django.db import models
from django.conf import settings


class Notification(models.Model):
    """User notification model."""

    TYPE_CHOICES = [
        ('task_assigned', 'Task Assigned'),
        ('task_updated', 'Task Updated'),
        ('task_completed', 'Task Completed'),
        ('new_comment', 'New Comment'),
        ('comment_reply', 'Comment Reply'),
        ('mention', 'Mentioned'),
        ('project_invitation', 'Project Invitation'),
        ('deadline_reminder', 'Deadline Reminder'),
        ('project_update', 'Project Update'),
        ('member_added', 'Member Added'),
        ('member_removed', 'Member Removed'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    recipient = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='notifications'
    )
    sender = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='sent_notifications'
    )
    notification_type = models.CharField(max_length=30, choices=TYPE_CHOICES)
    title = models.CharField(max_length=255)
    message = models.TextField()
    data = models.JSONField(default=dict, blank=True)  # extra context
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'notifications'
        ordering = ['-created_at']

    def __str__(self):
        return f'Notification ({self.notification_type}) for {self.recipient.email}'
