"""
Activity Log model for tracking all project/task actions.
"""
import uuid
from django.db import models
from django.conf import settings


class ActivityLog(models.Model):
    """Tracks all significant actions within projects and tasks."""

    ACTION_CHOICES = [
        # Project actions
        ('project_created', 'Project Created'),
        ('project_updated', 'Project Updated'),
        ('project_archived', 'Project Archived'),
        ('project_deleted', 'Project Deleted'),
        # Member actions
        ('member_added', 'Member Added'),
        ('member_removed', 'Member Removed'),
        ('member_role_changed', 'Member Role Changed'),
        # Task actions
        ('task_created', 'Task Created'),
        ('task_updated', 'Task Updated'),
        ('task_deleted', 'Task Deleted'),
        ('task_assigned', 'Task Assigned'),
        ('task_moved', 'Task Moved'),
        ('task_completed', 'Task Completed'),
        # Comment actions
        ('comment_added', 'Comment Added'),
        ('comment_edited', 'Comment Edited'),
        ('comment_deleted', 'Comment Deleted'),
        # Attachment actions
        ('attachment_uploaded', 'Attachment Uploaded'),
        ('attachment_deleted', 'Attachment Deleted'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    project = models.ForeignKey(
        'projects.Project',
        on_delete=models.CASCADE,
        related_name='activity_logs',
        null=True,
        blank=True
    )
    task = models.ForeignKey(
        'tasks.Task',
        on_delete=models.CASCADE,
        related_name='activity_logs',
        null=True,
        blank=True
    )
    actor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='activity_logs'
    )
    action = models.CharField(max_length=50, choices=ACTION_CHOICES)
    description = models.TextField()
    metadata = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'activity_logs'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['project', '-created_at']),
            models.Index(fields=['task', '-created_at']),
            models.Index(fields=['actor', '-created_at']),
        ]

    def __str__(self):
        return f'{self.actor} - {self.action} at {self.created_at}'
