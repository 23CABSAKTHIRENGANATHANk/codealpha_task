"""
Core utility functions for TaskFlow Pro.
"""
import hashlib
import secrets
import string
from django.utils import timezone


def generate_token(length=32):
    """Generate a secure random token."""
    alphabet = string.ascii_letters + string.digits
    return ''.join(secrets.choice(alphabet) for _ in range(length))


def hash_token(token):
    """Hash a token using SHA-256."""
    return hashlib.sha256(token.encode()).hexdigest()


def is_token_expired(created_at, expiry_hours=24):
    """Check if a token has expired."""
    now = timezone.now()
    diff = now - created_at
    return diff.total_seconds() > (expiry_hours * 3600)


def success_response(data=None, message='Success', status=200):
    """Standard success response format."""
    return {
        'success': True,
        'message': message,
        'data': data,
        'status_code': status,
    }


def error_response(message='Error', errors=None, status=400):
    """Standard error response format."""
    return {
        'success': False,
        'message': message,
        'errors': errors,
        'status_code': status,
    }
