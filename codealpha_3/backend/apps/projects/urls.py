"""
Project URL patterns.
"""
from django.urls import path
from .views import (
    ProjectListCreateView, ProjectDetailView, ArchiveProjectView,
    ProjectMembersView, RemoveMemberView, ProjectActivityView, ProjectStatsView
)

urlpatterns = [
    path('', ProjectListCreateView.as_view(), name='project-list'),
    path('stats/', ProjectStatsView.as_view(), name='project-stats'),
    path('<uuid:pk>/', ProjectDetailView.as_view(), name='project-detail'),
    path('<uuid:pk>/archive/', ArchiveProjectView.as_view(), name='project-archive'),
    path('<uuid:pk>/members/', ProjectMembersView.as_view(), name='project-members'),
    path('<uuid:pk>/members/<uuid:user_id>/', RemoveMemberView.as_view(), name='remove-member'),
    path('<uuid:pk>/activity/', ProjectActivityView.as_view(), name='project-activity'),
]
