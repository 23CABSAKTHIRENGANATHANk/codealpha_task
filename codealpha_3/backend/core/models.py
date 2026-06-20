"""
Core base model with common timestamps and utility methods.
"""
import uuid
from django.db import models


class TimeStampedModel(models.Model):
    """Abstract base model providing auto timestamp fields."""
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class UUIDModel(models.Model):
    """Abstract base model using UUID as primary key."""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)

    class Meta:
        abstract = True


class BaseModel(UUIDModel, TimeStampedModel):
    """Abstract base model with UUID pk and timestamps."""

    class Meta:
        abstract = True
        ordering = ['-created_at']
