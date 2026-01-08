"""
WebSocket consumer for GraphQL subscriptions using Django Channels.
"""
import json
from channels.generic.websocket import AsyncJsonWebsocketConsumer
from channels.db import database_sync_to_async
from asgiref.sync import sync_to_async


class GraphQLSubscriptionConsumer(AsyncJsonWebsocketConsumer):
    """
    WebSocket consumer that handles GraphQL subscription connections.
    Clients subscribe to specific channels based on organization and resource type.
    """
    
    async def connect(self):
        """Handle WebSocket connection."""
        self.subscriptions = set()
        await self.accept()
    
    async def disconnect(self, close_code):
        """Handle WebSocket disconnection - leave all subscription groups."""
        for group_name in self.subscriptions:
            await self.channel_layer.group_discard(group_name, self.channel_name)
        self.subscriptions.clear()
    
    async def receive_json(self, content):
        """
        Handle incoming WebSocket messages.
        Expected format:
        {
            "type": "subscribe" | "unsubscribe",
            "subscription": "task_created" | "task_updated" | "project_created" | etc.,
            "organizationSlug": "org-slug",
            "projectId": "123" (optional),
            "taskId": "456" (optional)
        }
        """
        msg_type = content.get('type')
        subscription = content.get('subscription')
        org_slug = content.get('organizationSlug')
        project_id = content.get('projectId')
        task_id = content.get('taskId')
        
        if not subscription or not org_slug:
            await self.send_json({
                'type': 'error',
                'message': 'Missing required fields: subscription, organizationSlug'
            })
            return
        
        # Build group name based on subscription type
        group_name = self._build_group_name(subscription, org_slug, project_id, task_id)
        
        if msg_type == 'subscribe':
            await self.channel_layer.group_add(group_name, self.channel_name)
            self.subscriptions.add(group_name)
            await self.send_json({
                'type': 'subscribed',
                'subscription': subscription,
                'group': group_name
            })
        
        elif msg_type == 'unsubscribe':
            await self.channel_layer.group_discard(group_name, self.channel_name)
            self.subscriptions.discard(group_name)
            await self.send_json({
                'type': 'unsubscribed',
                'subscription': subscription,
                'group': group_name
            })
    
    def _build_group_name(self, subscription, org_slug, project_id=None, task_id=None):
        """Build a channel group name based on subscription parameters."""
        if subscription in ('task_created', 'task_updated', 'task_deleted') and project_id:
            return f'{subscription}_{org_slug}_{project_id}'
        elif subscription == 'comment_added' and task_id:
            return f'{subscription}_{org_slug}_{task_id}'
        else:
            return f'{subscription}_{org_slug}'
    
    async def subscription_message(self, event):
        """
        Handle subscription messages from channel layer.
        This is called when broadcast_subscription sends a message.
        """
        await self.send_json({
            'type': 'subscription_data',
            'subscription': event['subscription'],
            'data': event['data']
        })


async def broadcast_subscription(channel_layer, subscription, org_slug, data, project_id=None, task_id=None):
    """
    Broadcast a subscription event to all connected clients.
    
    Args:
        channel_layer: Django Channels layer
        subscription: Type of subscription (task_created, task_updated, etc.)
        org_slug: Organization slug for scoping
        data: The data to broadcast (serialized model)
        project_id: Optional project ID for task subscriptions
        task_id: Optional task ID for comment subscriptions
    """
    # Build group name
    if subscription in ('task_created', 'task_updated', 'task_deleted') and project_id:
        group_name = f'{subscription}_{org_slug}_{project_id}'
    elif subscription == 'comment_added' and task_id:
        group_name = f'{subscription}_{org_slug}_{task_id}'
    else:
        group_name = f'{subscription}_{org_slug}'
    
    # Also broadcast to organization-wide group for subscriptions without specific IDs
    org_group_name = f'{subscription}_{org_slug}'
    
    await channel_layer.group_send(
        group_name,
        {
            'type': 'subscription_message',
            'subscription': subscription,
            'data': data
        }
    )
    
    # If we sent to a specific group, also send to the org-wide group
    if group_name != org_group_name:
        await channel_layer.group_send(
            org_group_name,
            {
                'type': 'subscription_message',
                'subscription': subscription,
                'data': data
            }
        )
