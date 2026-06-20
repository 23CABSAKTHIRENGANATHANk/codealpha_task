"""
Custom RBAC permissions for TaskFlow Pro.
"""
from rest_framework.permissions import BasePermission
from apps.projects.models import ProjectMember


class IsProjectMember(BasePermission):
    """Allow access only to members of the project."""

    def has_permission(self, request, view):
        project_id = view.kwargs.get('project_id') or view.kwargs.get('pk')
        if not project_id:
            return True
        return ProjectMember.objects.filter(
            project_id=project_id,
            user=request.user
        ).exists()

    def has_object_permission(self, request, view, obj):
        project = getattr(obj, 'project', obj)
        return ProjectMember.objects.filter(
            project=project,
            user=request.user
        ).exists()


class IsProjectManager(BasePermission):
    """Allow access only to project managers or admins."""

    def has_permission(self, request, view):
        project_id = view.kwargs.get('project_id') or view.kwargs.get('pk')
        if not project_id:
            return True
        return ProjectMember.objects.filter(
            project_id=project_id,
            user=request.user,
            role__in=['manager', 'admin']
        ).exists()

    def has_object_permission(self, request, view, obj):
        project = getattr(obj, 'project', obj)
        return ProjectMember.objects.filter(
            project=project,
            user=request.user,
            role__in=['manager', 'admin']
        ).exists()


class IsOwnerOrReadOnly(BasePermission):
    """Object-level permission - only owner can edit."""

    def has_object_permission(self, request, view, obj):
        from rest_framework.permissions import SAFE_METHODS
        if request.method in SAFE_METHODS:
            return True
        owner = getattr(obj, 'owner', None) or getattr(obj, 'created_by', None) or getattr(obj, 'author', None)
        return owner == request.user


class IsSiteAdmin(BasePermission):
    """Allow access only to site administrators."""

    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'admin'
