from django.utils.deprecation import MiddlewareMixin
from ..models import Organization


class OrganizationMiddleware(MiddlewareMixin):
    """
    Middleware to extract and validate organization context from headers or query params.
    Stores organization in request for use in GraphQL resolvers.
    """
    
    def process_request(self, request):
        # Try to get organization slug from headers first
        organization_slug = request.headers.get('X-Organization-Slug')
        
        # Fallback to query parameter
        if not organization_slug:
            organization_slug = request.GET.get('organization_slug')
        
        # Store in request for later use
        if organization_slug:
            try:
                organization = Organization.objects.get(slug=organization_slug)
                request.organization = organization
            except Organization.DoesNotExist:
                request.organization = None
        else:
            request.organization = None
        
        return None
