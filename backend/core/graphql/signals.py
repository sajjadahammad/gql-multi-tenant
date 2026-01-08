"""
Django signals for broadcasting subscription events when models change.
"""
from django.db.models.signals import post_save, post_delete
from django.dispatch import receiver
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync
from ..models import Project, Task, TaskComment
from .consumers import broadcast_subscription


def serialize_project(project):
    """Serialize a Project instance for subscription broadcast."""
    return {
        'id': str(project.id),
        'name': project.name,
        'description': project.description,
        'status': project.status,
        'dueDate': project.due_date.isoformat() if project.due_date else None,
        'createdAt': project.created_at.isoformat(),
        'organization': {
            'id': str(project.organization.id),
            'slug': project.organization.slug,
            'name': project.organization.name
        }
    }


def serialize_task(task):
    """Serialize a Task instance for subscription broadcast."""
    return {
        'id': str(task.id),
        'title': task.title,
        'description': task.description,
        'status': task.status,
        'assigneeEmail': task.assignee_email,
        'dueDate': task.due_date.isoformat() if task.due_date else None,
        'createdAt': task.created_at.isoformat(),
        'project': {
            'id': str(task.project.id),
            'name': task.project.name
        }
    }


def serialize_comment(comment):
    """Serialize a TaskComment instance for subscription broadcast."""
    return {
        'id': str(comment.id),
        'content': comment.content,
        'authorEmail': comment.author_email,
        'timestamp': comment.timestamp.isoformat(),
        'task': {
            'id': str(comment.task.id),
            'title': comment.task.title
        }
    }


@receiver(post_save, sender=Project)
def project_saved(sender, instance, created, **kwargs):
    """Broadcast project_created or project_updated when a project is saved."""
    channel_layer = get_channel_layer()
    if channel_layer is None:
        return
    
    subscription = 'project_created' if created else 'project_updated'
    org_slug = instance.organization.slug
    data = serialize_project(instance)
    
    async_to_sync(broadcast_subscription)(
        channel_layer,
        subscription,
        org_slug,
        data
    )


@receiver(post_save, sender=Task)
def task_saved(sender, instance, created, **kwargs):
    """Broadcast task_created or task_updated when a task is saved."""
    channel_layer = get_channel_layer()
    if channel_layer is None:
        return
    
    subscription = 'task_created' if created else 'task_updated'
    org_slug = instance.project.organization.slug
    project_id = str(instance.project.id)
    data = serialize_task(instance)
    
    async_to_sync(broadcast_subscription)(
        channel_layer,
        subscription,
        org_slug,
        data,
        project_id=project_id
    )


@receiver(post_delete, sender=Task)
def task_deleted(sender, instance, **kwargs):
    """Broadcast task_deleted when a task is deleted."""
    channel_layer = get_channel_layer()
    if channel_layer is None:
        return
    
    org_slug = instance.project.organization.slug
    project_id = str(instance.project.id)
    data = {
        'id': str(instance.id),
        'projectId': project_id
    }
    
    async_to_sync(broadcast_subscription)(
        channel_layer,
        'task_deleted',
        org_slug,
        data,
        project_id=project_id
    )


@receiver(post_save, sender=TaskComment)
def comment_added(sender, instance, created, **kwargs):
    """Broadcast comment_added when a new comment is created."""
    if not created:
        return
    
    channel_layer = get_channel_layer()
    if channel_layer is None:
        return
    
    org_slug = instance.task.project.organization.slug
    task_id = str(instance.task.id)
    data = serialize_comment(instance)
    
    async_to_sync(broadcast_subscription)(
        channel_layer,
        'comment_added',
        org_slug,
        data,
        task_id=task_id
    )
