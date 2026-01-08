"""
WebSocket URL routing for Django Channels.
"""
from django.urls import path
from core.graphql.consumers import GraphQLSubscriptionConsumer

websocket_urlpatterns = [
    path('ws/graphql/', GraphQLSubscriptionConsumer.as_asgi()),
]
