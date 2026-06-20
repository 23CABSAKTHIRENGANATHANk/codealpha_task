"""
Django Channels WebSocket consumers for real-time features.
"""
import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from django.contrib.auth import get_user_model

User = get_user_model()


class ProjectBoardConsumer(AsyncWebsocketConsumer):
    """
    WebSocket consumer for real-time kanban board updates.
    Handles: task_created, task_updated, task_deleted, task_moved, new_comment.
    """

    async def connect(self):
        self.project_id = self.scope['url_route']['kwargs']['project_id']
        self.room_group_name = f'project_{self.project_id}'
        user = self.scope.get('user')

        if not user or not user.is_authenticated:
            await self.close()
            return

        # Verify project membership
        is_member = await self.check_membership(user, self.project_id)
        if not is_member:
            await self.close()
            return

        # Join room group
        await self.channel_layer.group_add(self.room_group_name, self.channel_name)
        await self.accept()

        # Broadcast user join
        await self.channel_layer.group_send(self.room_group_name, {
            'type': 'user_joined',
            'user_id': str(user.id),
            'username': user.full_name,
        })

    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(self.room_group_name, self.channel_name)

    async def receive(self, text_data):
        """Handle incoming messages from the client."""
        try:
            data = json.loads(text_data)
            msg_type = data.get('type')
            # Relay board messages
            if msg_type in ['task_created', 'task_updated', 'task_deleted', 'task_moved']:
                await self.channel_layer.group_send(self.room_group_name, {
                    'type': 'board_message',
                    'message': data
                })
        except json.JSONDecodeError:
            pass

    async def board_message(self, event):
        """Send board update to WebSocket client."""
        await self.send(text_data=json.dumps(event['message']))

    async def task_created(self, event):
        await self.send(text_data=json.dumps(event))

    async def task_updated(self, event):
        await self.send(text_data=json.dumps(event))

    async def task_deleted(self, event):
        await self.send(text_data=json.dumps(event))

    async def task_moved(self, event):
        await self.send(text_data=json.dumps(event))

    async def new_comment(self, event):
        await self.send(text_data=json.dumps(event))

    async def user_joined(self, event):
        await self.send(text_data=json.dumps(event))

    @database_sync_to_async
    def check_membership(self, user, project_id):
        from apps.projects.models import ProjectMember
        return ProjectMember.objects.filter(project_id=project_id, user=user).exists()


class NotificationConsumer(AsyncWebsocketConsumer):
    """
    WebSocket consumer for real-time user notifications.
    Each user has their own notification channel.
    """

    async def connect(self):
        user = self.scope.get('user')
        if not user or not user.is_authenticated:
            await self.close()
            return
        self.room_group_name = f'notifications_{user.id}'
        await self.channel_layer.group_add(self.room_group_name, self.channel_name)
        await self.accept()
        # Set user online
        await self.set_user_online(user, True)

    async def disconnect(self, close_code):
        user = self.scope.get('user')
        if user and user.is_authenticated:
            await self.set_user_online(user, False)
        await self.channel_layer.group_discard(self.room_group_name, self.channel_name)

    async def receive(self, text_data):
        pass  # Notifications are server-push only

    async def notification_message(self, event):
        """Push notification to client."""
        await self.send(text_data=json.dumps(event['notification']))

    @database_sync_to_async
    def set_user_online(self, user, is_online):
        if is_online:
            user.set_online()
        else:
            user.set_offline()


class PresenceConsumer(AsyncWebsocketConsumer):
    """
    WebSocket consumer for tracking user online/offline presence.
    Broadcasts to all connected users in a project.
    """

    async def connect(self):
        user = self.scope.get('user')
        if not user or not user.is_authenticated:
            await self.close()
            return
        self.user_id = str(user.id)
        self.room_group_name = 'presence'
        await self.channel_layer.group_add(self.room_group_name, self.channel_name)
        await self.accept()
        # Announce presence
        await self.channel_layer.group_send(self.room_group_name, {
            'type': 'presence_update',
            'user_id': self.user_id,
            'is_online': True,
        })

    async def disconnect(self, close_code):
        await self.channel_layer.group_send(self.room_group_name, {
            'type': 'presence_update',
            'user_id': getattr(self, 'user_id', ''),
            'is_online': False,
        })
        await self.channel_layer.group_discard(self.room_group_name, self.channel_name)

    async def receive(self, text_data):
        pass

    async def presence_update(self, event):
        await self.send(text_data=json.dumps({
            'type': 'presence_update',
            'user_id': event['user_id'],
            'is_online': event['is_online'],
        }))
