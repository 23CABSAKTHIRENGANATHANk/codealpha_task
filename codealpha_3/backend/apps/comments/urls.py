"""
Comment URL patterns.
"""
from django.urls import path
from .views import TaskCommentListCreateView, CommentDetailView

urlpatterns = [
    path('tasks/<uuid:task_id>/comments/', TaskCommentListCreateView.as_view(), name='task-comments'),
    path('<uuid:pk>/', CommentDetailView.as_view(), name='comment-detail'),
]
