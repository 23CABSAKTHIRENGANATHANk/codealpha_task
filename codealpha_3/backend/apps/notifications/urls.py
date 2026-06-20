"""
Notification URL patterns.
"""
from django.urls import path
from .views import (
    NotificationListView, MarkNotificationReadView,
    MarkAllNotificationsReadView, DeleteNotificationView
)

urlpatterns = [
    path('', NotificationListView.as_view(), name='notification-list'),
    path('mark-all-read/', MarkAllNotificationsReadView.as_view(), name='notifications-mark-all-read'),
    path('<uuid:pk>/read/', MarkNotificationReadView.as_view(), name='notification-read'),
    path('<uuid:pk>/', DeleteNotificationView.as_view(), name='notification-delete'),
]
