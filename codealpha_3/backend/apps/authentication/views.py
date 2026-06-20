"""
Authentication views — Register, Login, Logout, Password Reset.
"""
from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenRefreshView
from django.contrib.auth import get_user_model
from django.utils import timezone
from django.core.mail import send_mail
from django.conf import settings
from .serializers import (
    RegisterSerializer, LoginSerializer,
    ForgotPasswordSerializer, ResetPasswordSerializer, ChangePasswordSerializer
)
from apps.users.models import PasswordResetToken
from apps.users.serializers import UserSerializer
from core.utils import generate_token, hash_token, is_token_expired

User = get_user_model()


class RegisterView(generics.CreateAPIView):
    """Register a new user."""
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response({
            'success': True,
            'message': 'Account created successfully.',
            'data': {
                'user': UserSerializer(user).data,
                'access': str(refresh.access_token),
                'refresh': str(refresh),
            }
        }, status=status.HTTP_201_CREATED)


class LoginView(APIView):
    """Login and return JWT tokens."""
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        return Response({
            'success': True,
            'message': 'Login successful.',
            'data': {
                'user': UserSerializer(data['user']).data,
                'access': data['access'],
                'refresh': data['refresh'],
            }
        }, status=status.HTTP_200_OK)


class LogoutView(APIView):
    """Blacklist the refresh token on logout."""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            refresh_token = request.data.get('refresh')
            token = RefreshToken(refresh_token)
            token.blacklist()
            return Response({'success': True, 'message': 'Logged out successfully.'})
        except Exception:
            return Response({'success': False, 'message': 'Invalid token.'}, status=status.HTTP_400_BAD_REQUEST)


class MeView(APIView):
    """Get current authenticated user profile."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response({
            'success': True,
            'data': UserSerializer(request.user).data
        })


class ForgotPasswordView(APIView):
    """Send password reset email."""
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ForgotPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data['email']
        try:
            user = User.objects.get(email=email)
            # Invalidate previous tokens
            PasswordResetToken.objects.filter(user=user, is_used=False).update(is_used=True)
            # Generate new token
            raw_token = generate_token()
            hashed = hash_token(raw_token)
            PasswordResetToken.objects.create(user=user, token=hashed)
            reset_link = f"{settings.FRONTEND_URL}/auth/reset-password?token={raw_token}"
            send_mail(
                subject='TaskFlow Pro — Password Reset',
                message=f'Click to reset your password: {reset_link}\n\nThis link expires in 24 hours.',
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[email],
                fail_silently=True,
            )
        except User.DoesNotExist:
            pass  # Don't reveal if email exists
        return Response({'success': True, 'message': 'If that email exists, a reset link has been sent.'})


class ResetPasswordView(APIView):
    """Reset password using a valid token."""
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ResetPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        raw_token = serializer.validated_data['token']
        hashed = hash_token(raw_token)
        try:
            reset_token = PasswordResetToken.objects.get(token=hashed, is_used=False)
        except PasswordResetToken.DoesNotExist:
            return Response({'success': False, 'message': 'Invalid or expired reset token.'}, status=400)
        if is_token_expired(reset_token.created_at, expiry_hours=24):
            reset_token.is_used = True
            reset_token.save()
            return Response({'success': False, 'message': 'Reset token has expired.'}, status=400)
        reset_token.user.set_password(serializer.validated_data['password'])
        reset_token.user.save()
        reset_token.is_used = True
        reset_token.save()
        return Response({'success': True, 'message': 'Password reset successful.'})


class ChangePasswordView(APIView):
    """Change password for authenticated user."""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        if not request.user.check_password(serializer.validated_data['old_password']):
            return Response({'success': False, 'message': 'Incorrect current password.'}, status=400)
        request.user.set_password(serializer.validated_data['new_password'])
        request.user.save()
        return Response({'success': True, 'message': 'Password changed successfully.'})
