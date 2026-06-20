"""
User URL patterns.
"""
from django.urls import path
from .views import UserListView, UserDetailView, UpdateProfileView, AvatarUploadView

urlpatterns = [
    path('', UserListView.as_view(), name='user-list'),
    path('<uuid:pk>/', UserDetailView.as_view(), name='user-detail'),
    path('profile/update/', UpdateProfileView.as_view(), name='profile-update'),
    path('avatar/upload/', AvatarUploadView.as_view(), name='avatar-upload'),
]
