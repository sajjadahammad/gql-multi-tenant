import graphene
from rx import Observable
from .types import TaskType, ProjectType, TaskCommentType


class Subscription(graphene.ObjectType):
    """GraphQL Subscriptions for real-time updates"""
    
    # Task subscriptions
    task_created = graphene.Field(
        TaskType,
        project_id=graphene.ID(required=True),
        organization_slug=graphene.String(required=True)
    )
    
    task_updated = graphene.Field(
        TaskType,
        project_id=graphene.ID(),
        organization_slug=graphene.String(required=True)
    )
    
    task_deleted = graphene.Field(
        graphene.ID,
        project_id=graphene.ID(),
        organization_slug=graphene.String(required=True)
    )
    
    # Project subscriptions
    project_created = graphene.Field(
        ProjectType,
        organization_slug=graphene.String(required=True)
    )
    
    project_updated = graphene.Field(
        ProjectType,
        organization_slug=graphene.String(required=True)
    )
    
    # Comment subscriptions
    comment_added = graphene.Field(
        TaskCommentType,
        task_id=graphene.ID(required=True),
        organization_slug=graphene.String(required=True)
    )
    
    def resolve_task_created(root, info, project_id, organization_slug):
        """Subscribe to new tasks in a project"""
        # In production, this would use channels/websockets
        # For now, return a placeholder observable
        return Observable.empty()
    
    def resolve_task_updated(root, info, organization_slug, project_id=None):
        """Subscribe to task updates"""
        return Observable.empty()
    
    def resolve_task_deleted(root, info, organization_slug, project_id=None):
        """Subscribe to task deletions"""
        return Observable.empty()
    
    def resolve_project_created(root, info, organization_slug):
        """Subscribe to new projects in an organization"""
        return Observable.empty()
    
    def resolve_project_updated(root, info, organization_slug):
        """Subscribe to project updates"""
        return Observable.empty()
    
    def resolve_comment_added(root, info, task_id, organization_slug):
        """Subscribe to new comments on a task"""
        return Observable.empty()


# Event types for subscription triggers
class SubscriptionEvents:
    TASK_CREATED = 'task_created'
    TASK_UPDATED = 'task_updated'
    TASK_DELETED = 'task_deleted'
    PROJECT_CREATED = 'project_created'
    PROJECT_UPDATED = 'project_updated'
    COMMENT_ADDED = 'comment_added'
