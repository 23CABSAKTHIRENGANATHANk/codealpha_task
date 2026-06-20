"""
Comment serializers.
"""
from rest_framework import serializers
from .models import Comment
from apps.users.serializers import UserMiniSerializer


class CommentSerializer(serializers.ModelSerializer):
    author = UserMiniSerializer(read_only=True)
    mentions = UserMiniSerializer(many=True, read_only=True)
    replies = serializers.SerializerMethodField()
    reply_count = serializers.ReadOnlyField()

    class Meta:
        model = Comment
        fields = [
            'id', 'task', 'author', 'content', 'parent',
            'mentions', 'replies', 'reply_count',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'author', 'task', 'created_at', 'updated_at']

    def get_replies(self, obj):
        if obj.parent is not None:
            return []  # Don't recurse into replies of replies
        replies = obj.replies.all()
        return CommentSerializer(replies, many=True, context=self.context).data


class CommentCreateSerializer(serializers.ModelSerializer):
    mention_ids = serializers.ListField(
        child=serializers.UUIDField(),
        required=False,
        default=list,
        write_only=True
    )

    class Meta:
        model = Comment
        fields = ['content', 'parent', 'mention_ids']

    def create(self, validated_data):
        mention_ids = validated_data.pop('mention_ids', [])
        comment = Comment.objects.create(**validated_data)
        if mention_ids:
            from django.contrib.auth import get_user_model
            User = get_user_model()
            users = User.objects.filter(id__in=mention_ids)
            comment.mentions.set(users)
        return comment
