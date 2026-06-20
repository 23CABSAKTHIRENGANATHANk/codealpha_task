"""
Task and Board URL patterns.
"""
from django.urls import path
from .views import (
    BoardView, ColumnCreateView, ColumnDetailView, ColumnReorderView,
    TaskListCreateView, TaskDetailView, TaskMoveView, TaskDuplicateView,
    AttachmentUploadView, AttachmentDeleteView
)

urlpatterns = [
    # Board & Columns
    path('board/<uuid:project_id>/', BoardView.as_view(), name='board-detail'),
    path('board/<uuid:board_id>/columns/', ColumnCreateView.as_view(), name='column-create'),
    path('board/<uuid:board_id>/columns/reorder/', ColumnReorderView.as_view(), name='column-reorder'),
    path('columns/<uuid:pk>/', ColumnDetailView.as_view(), name='column-detail'),
    # Tasks
    path('', TaskListCreateView.as_view(), name='task-list'),
    path('<uuid:pk>/', TaskDetailView.as_view(), name='task-detail'),
    path('<uuid:pk>/move/', TaskMoveView.as_view(), name='task-move'),
    path('<uuid:pk>/duplicate/', TaskDuplicateView.as_view(), name='task-duplicate'),
    # Attachments
    path('<uuid:task_id>/attachments/', AttachmentUploadView.as_view(), name='attachment-upload'),
    path('attachments/<uuid:pk>/', AttachmentDeleteView.as_view(), name='attachment-delete'),
]
