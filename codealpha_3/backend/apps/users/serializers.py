"""
User serializers.
"""
from rest_framework import serializers
from django.contrib.auth import get_user_model

User = get_user_model()


class UserMiniSerializer(serializers.ModelSerializer):
    """Minimal user info for nesting."""
    full_name = serializers.ReadOnlyField()

    class Meta:
        model = User
        fields = ['id', 'email', 'username', 'full_name', 'avatar', 'is_online', 'role']


class UserSerializer(serializers.ModelSerializer):
    """Full user profile serializer."""
    full_name = serializers.ReadOnlyField()

    class Meta:
        model = User
        fields = [
            'id', 'email', 'username', 'first_name', 'last_name',
            'full_name', 'avatar', 'bio', 'job_title', 'role',
            'is_online', 'last_seen', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'email', 'role', 'is_online', 'last_seen', 'created_at', 'updated_at']


class UserUpdateSerializer(serializers.ModelSerializer):
    """Serializer for updating user profile."""

    class Meta:
        model = User
        fields = ['first_name', 'last_name', 'username', 'bio', 'job_title', 'avatar']

    def validate_username(self, value):
        user = self.context['request'].user
        if User.objects.exclude(pk=user.pk).filter(username=value).exists():
            raise serializers.ValidationError('Username already taken.')
        return value


class AvatarUploadSerializer(serializers.ModelSerializer):
    """Serializer for avatar URL after Cloudinary upload."""
    avatar = serializers.URLField(required=True)

    class Meta:
        model = User
        fields = ['avatar']
