"""
Task, Board, Column, and Attachment views.
"""
from rest_framework import generics, status, filters
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend
from .models import Task, Board, Column, Attachment
from .serializers import (
    TaskSerializer, TaskCreateSerializer, TaskMoveSerializer,
    BoardSerializer, ColumnSerializer, ColumnReorderSerializer,
    AttachmentSerializer, AttachmentUploadSerializer
)
from apps.projects.models import ProjectMember
import cloudinary.uploader


class BoardView(APIView):
    """Get full board with columns and tasks for a project."""
    permission_classes = [IsAuthenticated]

    def get(self, request, project_id):
        if not ProjectMember.objects.filter(project_id=project_id, user=request.user).exists():
            return Response({'success': False, 'message': 'Access denied.'}, status=403)
        try:
            board = Board.objects.prefetch_related(
                'columns__tasks__assignee',
                'columns__tasks__created_by',
                'columns__tasks__attachments',
            ).get(project_id=project_id)
        except Board.DoesNotExist:
            return Response({'success': False, 'message': 'Board not found.'}, status=404)
        return Response({'success': True, 'data': BoardSerializer(board).data})


class ColumnCreateView(APIView):
    """Add a new column to a board."""
    permission_classes = [IsAuthenticated]

    def post(self, request, board_id):
        try:
            board = Board.objects.get(id=board_id)
            if not ProjectMember.objects.filter(project=board.project, user=request.user).exists():
                return Response({'success': False, 'message': 'Access denied.'}, status=403)
        except Board.DoesNotExist:
            return Response({'success': False, 'message': 'Board not found.'}, status=404)
        max_order = board.columns.count()
        column = Column.objects.create(
            board=board,
            title=request.data.get('title', 'New Column'),
            color=request.data.get('color', '#6366f1'),
            order=max_order
        )
        return Response({'success': True, 'data': ColumnSerializer(column).data}, status=201)


class ColumnDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Update or delete a column."""
    serializer_class = ColumnSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Column.objects.filter(board__project__members__user=self.request.user)


class ColumnReorderView(APIView):
    """Reorder columns in a board."""
    permission_classes = [IsAuthenticated]

    def put(self, request, board_id):
        try:
            board = Board.objects.get(id=board_id)
            if not ProjectMember.objects.filter(project=board.project, user=request.user).exists():
                return Response({'success': False, 'message': 'Access denied.'}, status=403)
        except Board.DoesNotExist:
            return Response({'success': False, 'message': 'Board not found.'}, status=404)
        columns_data = request.data.get('columns', [])
        for item in columns_data:
            Column.objects.filter(id=item['id'], board=board).update(order=item['order'])
        return Response({'success': True, 'message': 'Columns reordered.'})


class TaskListCreateView(generics.ListCreateAPIView):
    """List tasks with filters or create a new task."""
    permission_classes = [IsAuthenticated]
    pagination_class = None
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['priority', 'status', 'assignee', 'project', 'column']
    search_fields = ['title', 'description']
    ordering_fields = ['created_at', 'due_date', 'order', 'priority']

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return TaskCreateSerializer
        return TaskSerializer

    def get_queryset(self):
        return Task.objects.filter(
            project__members__user=self.request.user
        ).select_related('assignee', 'created_by', 'column', 'project').distinct()

    def list(self, request, *args, **kwargs):
        queryset = self.filter_queryset(self.get_queryset())
        serializer = self.get_serializer(queryset, many=True)
        return Response({'success': True, 'data': serializer.data})

    def create(self, request, *args, **kwargs):
        project_id = request.data.get('project')
        if not ProjectMember.objects.filter(project_id=project_id, user=request.user).exists():
            return Response({'success': False, 'message': 'Access denied.'}, status=403)
        serializer = TaskCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        # Resolve assignee
        from django.contrib.auth import get_user_model
        User = get_user_model()
        assignee_id = serializer.validated_data.pop('assignee_id', None)
        assignee = User.objects.filter(id=assignee_id).first() if assignee_id else None
        # Get project
        from apps.projects.models import Project
        project = Project.objects.get(id=project_id)
        # Determine order
        column = serializer.validated_data.get('column')
        order = column.tasks.count() if column else 0
        task = Task.objects.create(
            **serializer.validated_data,
            project=project,
            created_by=request.user,
            assignee=assignee,
            order=order
        )
        # Log activity
        from apps.activity.models import ActivityLog
        ActivityLog.objects.create(
            project=project, task=task, actor=request.user,
            action='task_created',
            description=f'{request.user.full_name} created task "{task.title}"'
        )
        # Broadcast via WebSocket
        from apps.websockets.utils import broadcast_to_project
        broadcast_to_project(str(project.id), {
            'type': 'task_created',
            'task': TaskSerializer(task).data
        })
        return Response({'success': True, 'data': TaskSerializer(task).data}, status=201)


class TaskDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Get, update, or delete a task."""
    serializer_class = TaskSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Task.objects.filter(
            project__members__user=self.request.user
        ).select_related('assignee', 'created_by', 'column', 'project')

    def update(self, request, *args, **kwargs):
        kwargs['partial'] = True
        task = self.get_object()
        serializer = self.get_serializer(task, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        updated_task = serializer.save()
        # Log activity
        from apps.activity.models import ActivityLog
        ActivityLog.objects.create(
            project=updated_task.project, task=updated_task, actor=request.user,
            action='task_updated',
            description=f'{request.user.full_name} updated task "{updated_task.title}"'
        )
        # Broadcast
        from apps.websockets.utils import broadcast_to_project
        broadcast_to_project(str(updated_task.project_id), {
            'type': 'task_updated',
            'task': TaskSerializer(updated_task).data
        })
        return Response({'success': True, 'data': TaskSerializer(updated_task).data})

    def destroy(self, request, *args, **kwargs):
        task = self.get_object()
        project_id = str(task.project_id)
        task_id = str(task.id)
        title = task.title
        task.delete()
        from apps.websockets.utils import broadcast_to_project
        broadcast_to_project(project_id, {'type': 'task_deleted', 'task_id': task_id})
        return Response({'success': True, 'message': f'Task "{title}" deleted.'}, status=204)


class TaskMoveView(APIView):
    """Move a task to a different column."""
    permission_classes = [IsAuthenticated]

    def put(self, request, pk):
        try:
            task = Task.objects.get(pk=pk, project__members__user=request.user)
        except Task.DoesNotExist:
            return Response({'success': False, 'message': 'Task not found.'}, status=404)
        serializer = TaskMoveSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            new_column = Column.objects.get(id=serializer.validated_data['column_id'])
        except Column.DoesNotExist:
            return Response({'success': False, 'message': 'Column not found.'}, status=404)
        old_column = task.column
        task.column = new_column
        task.order = serializer.validated_data['order']
        # Update status based on column name
        status_map = {'to do': 'todo', 'in progress': 'in_progress', 'review': 'review', 'done': 'done'}
        col_title_lower = new_column.title.lower()
        if col_title_lower in status_map:
            task.status = status_map[col_title_lower]
        task.save()
        from apps.websockets.utils import broadcast_to_project
        broadcast_to_project(str(task.project_id), {
            'type': 'task_moved',
            'task_id': str(task.id),
            'column_id': str(new_column.id),
            'order': task.order
        })
        return Response({'success': True, 'data': TaskSerializer(task).data})


class TaskDuplicateView(APIView):
    """Duplicate a task."""
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        try:
            task = Task.objects.get(pk=pk, project__members__user=request.user)
        except Task.DoesNotExist:
            return Response({'success': False, 'message': 'Task not found.'}, status=404)
        new_task = Task.objects.create(
            column=task.column, project=task.project,
            title=f'{task.title} (Copy)',
            description=task.description, priority=task.priority,
            due_date=task.due_date, labels=task.labels, tags=task.tags,
            created_by=request.user, order=task.column.tasks.count()
        )
        return Response({'success': True, 'data': TaskSerializer(new_task).data}, status=201)


class AttachmentUploadView(APIView):
    """Upload attachment for a task."""
    permission_classes = [IsAuthenticated]

    def post(self, request, task_id):
        try:
            task = Task.objects.get(id=task_id, project__members__user=request.user)
        except Task.DoesNotExist:
            return Response({'success': False, 'message': 'Task not found.'}, status=404)
        file = request.FILES.get('file')
        if not file:
            return Response({'success': False, 'message': 'No file provided.'}, status=400)
        try:
            result = cloudinary.uploader.upload(file, folder='taskflow/attachments', resource_type='auto')
            # Detect file type
            content_type = file.content_type or ''
            if 'image' in content_type:
                file_type = 'image'
            elif 'pdf' in content_type:
                file_type = 'pdf'
            elif 'zip' in content_type or 'archive' in content_type:
                file_type = 'archive'
            elif 'document' in content_type or 'word' in content_type:
                file_type = 'document'
            else:
                file_type = 'other'
            attachment = Attachment.objects.create(
                task=task, uploaded_by=request.user,
                file_url=result['secure_url'],
                file_name=file.name,
                file_type=file_type,
                file_size=file.size,
                public_id=result['public_id']
            )
            return Response({'success': True, 'data': AttachmentSerializer(attachment).data}, status=201)
        except Exception as e:
            return Response({'success': False, 'message': str(e)}, status=500)


class AttachmentDeleteView(APIView):
    """Delete an attachment."""
    permission_classes = [IsAuthenticated]

    def delete(self, request, pk):
        try:
            attachment = Attachment.objects.get(pk=pk, task__project__members__user=request.user)
        except Attachment.DoesNotExist:
            return Response({'success': False, 'message': 'Attachment not found.'}, status=404)
        if attachment.public_id:
            try:
                cloudinary.uploader.destroy(attachment.public_id)
            except Exception:
                pass
        attachment.delete()
        return Response({'success': True, 'message': 'Attachment deleted.'}, status=204)
