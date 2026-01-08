"""
GraphQL Subscriptions for real-time updates.

Note: These subscriptions work via WebSocket connections handled by Django Channels.
The actual subscription logic is in consumers.py, and events are triggered via signals.py.

This file defines the GraphQL schema for subscriptions that clients can subscribe to.
"""
import graphene
from .types import TaskType, ProjectType, TaskCommentType


class Subscription(graphene.ObjectType):
    """
    GraphQL Subscriptions for real-time updates.
    
    Subscriptions are delivered via WebSocket at ws://localhost:8000/ws/graphql/
    
    Available subscriptions:
    - taskCreated: New task created in a project
    - taskUpdated: Task updated (status, title, etc.)
    - taskDeleted: Task deleted
    - projectCreated: New project created in organization
    - projectUpdated: Project updated
    - commentAdded: New comment added to a task
    """
    
    # Task subscriptions
    task_created = graphene.Field(
        TaskType,
        project_id=graphene.ID(required=True),
        organization_slug=graphene.String(required=True),
        description="Subscribe to new tasks created in a specific project"
    )
    
    task_updated = graphene.Field(
        TaskType,
        project_id=graphene.ID(),
        organization_slug=graphene.String(required=True),
        description="Subscribe to task updates. Optionally filter by project."
    )
    
    task_deleted = graphene.Field(
        graphene.ID,
        project_id=graphene.ID(),
        organization_slug=graphene.String(required=True),
        description="Subscribe to task deletions. Returns the deleted task ID."
    )
    
    # Project subscriptions
    project_created = graphene.Field(
        ProjectType,
        organization_slug=graphene.String(required=True),
        description="Subscribe to new projects created in the organization"
    )
    
    project_updated = graphene.Field(
        ProjectType,
        organization_slug=graphene.String(required=True),
        description="Subscribe to project updates in the organization"
    )
    
    # Comment subscriptions
    comment_added = graphene.Field(
        TaskCommentType,
        task_id=graphene.ID(required=True),
        organization_slug=graphene.String(required=True),
        description="Subscribe to new comments on a specific task"
    )


# Event types for subscription triggers (used by signals.py)
class SubscriptionEvents:
    TASK_CREATED = 'task_created'
    TASK_UPDATED = 'task_updated'
    TASK_DELETED = 'task_deleted'
    PROJECT_CREATED = 'project_created'
    PROJECT_UPDATED = 'project_updated'
    COMMENT_ADDED = 'comment_added'
