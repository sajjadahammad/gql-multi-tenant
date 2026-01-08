import graphene
from graphene_django import DjangoObjectType
from django.db.models import Q, Count, Case, When, IntegerField, FloatField
from ..models import Organization, Project, Task, TaskComment
from .types import OrganizationType, ProjectType, TaskType, ProjectStatsType


class Query(graphene.ObjectType):
    organizations = graphene.List(OrganizationType)
    
    organization = graphene.Field(
        OrganizationType,
        slug=graphene.String(required=True)
    )
    
    projects = graphene.List(
        ProjectType,
        organization_slug=graphene.String(required=True)
    )
    
    project = graphene.Field(
        ProjectType,
        id=graphene.ID(required=True),
        organization_slug=graphene.String(required=True)
    )
    
    tasks = graphene.List(
        TaskType,
        project_id=graphene.ID(required=True),
        organization_slug=graphene.String(required=True)
    )
    
    project_stats = graphene.Field(
        ProjectStatsType,
        project_id=graphene.ID(required=True),
        organization_slug=graphene.String(required=True)
    )
    
    def resolve_organizations(self, info):
        return Organization.objects.all()
    
    def resolve_organization(self, info, slug):
        try:
            return Organization.objects.get(slug=slug)
        except Organization.DoesNotExist:
            return None
    
    def resolve_projects(self, info, organization_slug):
        try:
            organization = Organization.objects.get(slug=organization_slug)
            return Project.objects.filter(organization=organization)
        except Organization.DoesNotExist:
            return []
    
    def resolve_project(self, info, id, organization_slug):
        try:
            organization = Organization.objects.get(slug=organization_slug)
            return Project.objects.get(id=id, organization=organization)
        except (Organization.DoesNotExist, Project.DoesNotExist):
            return None
    
    def resolve_tasks(self, info, project_id, organization_slug):
        try:
            organization = Organization.objects.get(slug=organization_slug)
            project = Project.objects.get(id=project_id, organization=organization)
            return Task.objects.filter(project=project)
        except (Organization.DoesNotExist, Project.DoesNotExist):
            return []
    
    def resolve_project_stats(self, info, project_id, organization_slug):
        try:
            organization = Organization.objects.get(slug=organization_slug)
            project = Project.objects.get(id=project_id, organization=organization)
            
            tasks = Task.objects.filter(project=project)
            total = tasks.count()
            todo = tasks.filter(status='TODO').count()
            in_progress = tasks.filter(status='IN_PROGRESS').count()
            done = tasks.filter(status='DONE').count()
            completion_rate = (done / total * 100) if total > 0 else 0.0
            
            return ProjectStatsType(
                total_tasks=total,
                todo_tasks=todo,
                in_progress_tasks=in_progress,
                done_tasks=done,
                completion_rate=completion_rate
            )
        except (Organization.DoesNotExist, Project.DoesNotExist):
            return None
