"""
User views.
"""
from rest_framework import generics, filters
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.contrib.auth import get_user_model
from .serializers import UserSerializer, UserUpdateSerializer, AvatarUploadSerializer
import cloudinary.uploader

User = get_user_model()


class UserListView(generics.ListAPIView):
    """List all users (search support)."""
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]
    pagination_class = None
    filter_backends = [filters.SearchFilter]
    search_fields = ['email', 'username', 'first_name', 'last_name']

    def get_queryset(self):
        return User.objects.exclude(id=self.request.user.id).filter(is_active=True)

    def list(self, request, *args, **kwargs):
        queryset = self.filter_queryset(self.get_queryset())
        serializer = self.get_serializer(queryset, many=True)
        return Response({'success': True, 'data': serializer.data})


class UserDetailView(generics.RetrieveAPIView):
    """Get user by ID."""
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]
    queryset = User.objects.filter(is_active=True)


class UpdateProfileView(generics.UpdateAPIView):
    """Update own profile."""
    serializer_class = UserUpdateSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user

    def update(self, request, *args, **kwargs):
        kwargs['partial'] = True
        response = super().update(request, *args, **kwargs)
        return Response({'success': True, 'message': 'Profile updated.', 'data': response.data})


class AvatarUploadView(APIView):
    """Upload avatar to Cloudinary."""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        file = request.FILES.get('avatar')
        if not file:
            return Response({'success': False, 'message': 'No file provided.'}, status=400)
        try:
            result = cloudinary.uploader.upload(
                file,
                folder='taskflow/avatars',
                transformation=[{'width': 400, 'height': 400, 'crop': 'fill', 'gravity': 'face'}]
            )
            request.user.avatar = result['secure_url']
            request.user.save(update_fields=['avatar'])
            return Response({'success': True, 'data': {'avatar': result['secure_url']}})
        except Exception as e:
            return Response({'success': False, 'message': str(e)}, status=500)
