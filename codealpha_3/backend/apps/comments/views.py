"""
Comment views.
"""
from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .models import Comment
from .serializers import CommentSerializer, CommentCreateSerializer
from apps.notifications.utils import create_notification


class TaskCommentListCreateView(generics.ListCreateAPIView):
    """List or create comments for a task."""
    permission_classes = [IsAuthenticated]
    pagination_class = None

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return CommentCreateSerializer
        return CommentSerializer

    def get_queryset(self):
        return Comment.objects.filter(
            task_id=self.kwargs['task_id'],
            task__project__members__user=self.request.user,
            parent=None  # top-level only, replies nested
        ).prefetch_related('replies__author', 'mentions', 'author')

    def list(self, request, *args, **kwargs):
        queryset = self.filter_queryset(self.get_queryset())
        serializer = self.get_serializer(queryset, many=True)
        return Response({'success': True, 'data': serializer.data})

    def create(self, request, *args, **kwargs):
        task_id = self.kwargs['task_id']
        from apps.tasks.models import Task
        try:
            task = Task.objects.get(id=task_id, project__members__user=request.user)
        except Task.DoesNotExist:
            return Response({'success': False, 'message': 'Task not found.'}, status=404)
        serializer = CommentCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        comment = serializer.save(task=task, author=request.user)
        # Notify task assignee
        if task.assignee and task.assignee != request.user:
            create_notification(
                recipient=task.assignee,
                sender=request.user,
                notification_type='new_comment',
                title='New comment on your task',
                message=f'{request.user.full_name} commented on "{task.title}"',
                data={'task_id': str(task.id), 'project_id': str(task.project_id)}
            )
        # Notify mentioned users
        for mentioned_user in comment.mentions.all():
            if mentioned_user != request.user:
                create_notification(
                    recipient=mentioned_user,
                    sender=request.user,
                    notification_type='mention',
                    title='You were mentioned',
                    message=f'{request.user.full_name} mentioned you in "{task.title}"',
                    data={'task_id': str(task.id)}
                )
        # Broadcast via WebSocket
        from apps.websockets.utils import broadcast_to_project
        broadcast_to_project(str(task.project_id), {
            'type': 'new_comment',
            'comment': CommentSerializer(comment).data
        })
        return Response({'success': True, 'data': CommentSerializer(comment).data}, status=201)


class CommentDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Update or delete a comment."""
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Comment.objects.filter(task__project__members__user=self.request.user)

    def get_serializer_class(self):
        return CommentCreateSerializer

    def update(self, request, *args, **kwargs):
        comment = self.get_object()
        if comment.author != request.user:
            return Response({'success': False, 'message': 'Cannot edit others\' comments.'}, status=403)
        serializer = CommentCreateSerializer(comment, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        updated = serializer.save()
        return Response({'success': True, 'data': CommentSerializer(updated).data})

    def destroy(self, request, *args, **kwargs):
        comment = self.get_object()
        if comment.author != request.user:
            return Response({'success': False, 'message': 'Cannot delete others\' comments.'}, status=403)
        comment.delete()
        return Response({'success': True, 'message': 'Comment deleted.'}, status=204)
