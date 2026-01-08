import graphene
from graphene_django import DjangoObjectType
from django.db.models import Q, Count, Case, When, IntegerField, FloatField
from ..models import Organization, Project, Task, TaskComment
from .types import OrganizationType, ProjectType, TaskType, ProjectStatsType, SearchResultType


# Filter Input Types for complex filtering
class ProjectFilterInput(graphene.InputObjectType):
    status = graphene.String()
    search = graphene.String()
    due_before = graphene.Date()
    due_after = graphene.Date()
    has_tasks = graphene.Boolean()


class TaskFilterInput(graphene.InputObjectType):
    status = graphene.String()
    search = graphene.String()
    assignee_email = graphene.String()
    due_before = graphene.Date()
    due_after = graphene.Date()
    priority = graphene.String()  # high, medium, low based on id


# Sorting Input Types
class SortOrder(graphene.Enum):
    ASC = 'asc'
    DESC = 'desc'


class ProjectSortField(graphene.Enum):
    NAME = 'name'
    CREATED_AT = 'created_at'
    DUE_DATE = 'due_date'
    STATUS = 'status'


class TaskSortField(graphene.Enum):
    TITLE = 'title'
    CREATED_AT = 'created_at'
    DUE_DATE = 'due_date'
    STATUS = 'status'


class Query(graphene.ObjectType):
    organizations = graphene.List(OrganizationType)
    
    organization = graphene.Field(
        OrganizationType,
        slug=graphene.String(required=True)
    )
    
    # Projects with filtering, sorting, and pagination
    projects = graphene.List(
        ProjectType,
        organization_slug=graphene.String(required=True),
        filter=graphene.Argument(ProjectFilterInput),
        sort_by=graphene.Argument(ProjectSortField),
        sort_order=graphene.Argument(SortOrder),
        limit=graphene.Int(),
        offset=graphene.Int()
    )
    
    project = graphene.Field(
        ProjectType,
        id=graphene.ID(),
        name=graphene.String(),
        organization_slug=graphene.String(required=True)
    )
    
    # Tasks with filtering, sorting, and pagination
    tasks = graphene.List(
        TaskType,
        project_id=graphene.ID(required=True),
        organization_slug=graphene.String(required=True),
        filter=graphene.Argument(TaskFilterInput),
        sort_by=graphene.Argument(TaskSortField),
        sort_order=graphene.Argument(SortOrder),
        limit=graphene.Int(),
        offset=graphene.Int()
    )
    
    # All tasks across projects with filtering
    all_tasks = graphene.List(
        TaskType,
        organization_slug=graphene.String(required=True),
        filter=graphene.Argument(TaskFilterInput),
        sort_by=graphene.Argument(TaskSortField),
        sort_order=graphene.Argument(SortOrder),
        limit=graphene.Int(),
        offset=graphene.Int()
    )
    
    project_stats = graphene.Field(
        ProjectStatsType,
        project_id=graphene.ID(required=True),
        organization_slug=graphene.String(required=True)
    )
    
    # Global search across projects and tasks
    search = graphene.Field(
        SearchResultType,
        organization_slug=graphene.String(required=True),
        query=graphene.String(required=True),
        limit=graphene.Int(default_value=10)
    )
    
    def resolve_organizations(self, info):
        return Organization.objects.all()
    
    def resolve_organization(self, info, slug):
        try:
            return Organization.objects.get(slug=slug)
        except Organization.DoesNotExist:
            return None
    
    def resolve_projects(self, info, organization_slug, filter=None, sort_by=None, sort_order=None, limit=None, offset=None):
        try:
            organization = Organization.objects.get(slug=organization_slug)
            queryset = Project.objects.filter(organization=organization)
            
            # Apply filters
            if filter:
                if filter.status:
                    queryset = queryset.filter(status=filter.status)
                if filter.search:
                    queryset = queryset.filter(
                        Q(name__icontains=filter.search) | 
                        Q(description__icontains=filter.search)
                    )
                if filter.due_before:
                    queryset = queryset.filter(due_date__lte=filter.due_before)
                if filter.due_after:
                    queryset = queryset.filter(due_date__gte=filter.due_after)
                if filter.has_tasks is not None:
                    if filter.has_tasks:
                        queryset = queryset.annotate(task_count=Count('task')).filter(task_count__gt=0)
                    else:
                        queryset = queryset.annotate(task_count=Count('task')).filter(task_count=0)
            
            # Apply sorting
            if sort_by:
                order_prefix = '-' if sort_order == SortOrder.DESC else ''
                queryset = queryset.order_by(f'{order_prefix}{sort_by.value}')
            else:
                queryset = queryset.order_by('-created_at')
            
            # Apply pagination
            if offset:
                queryset = queryset[offset:]
            if limit:
                queryset = queryset[:limit]
            
            return queryset
        except Organization.DoesNotExist:
            return []
    
    def resolve_project(self, info, organization_slug, id=None, name=None):
        try:
            organization = Organization.objects.get(slug=organization_slug)
            if id:
                return Project.objects.get(id=id, organization=organization)
            elif name:
                # URL-decode the name and search case-insensitively
                return Project.objects.get(name__iexact=name.replace('-', ' '), organization=organization)
            else:
                return None
        except (Organization.DoesNotExist, Project.DoesNotExist):
            return None
    
    def resolve_tasks(self, info, project_id, organization_slug, filter=None, sort_by=None, sort_order=None, limit=None, offset=None):
        try:
            organization = Organization.objects.get(slug=organization_slug)
            project = Project.objects.get(id=project_id, organization=organization)
            queryset = Task.objects.filter(project=project)
            
            queryset = apply_task_filters(queryset, filter, sort_by, sort_order, limit, offset)
            return queryset
        except (Organization.DoesNotExist, Project.DoesNotExist):
            return []
    
    def resolve_all_tasks(self, info, organization_slug, filter=None, sort_by=None, sort_order=None, limit=None, offset=None):
        try:
            organization = Organization.objects.get(slug=organization_slug)
            queryset = Task.objects.filter(project__organization=organization)
            
            queryset = apply_task_filters(queryset, filter, sort_by, sort_order, limit, offset)
            return queryset
        except Organization.DoesNotExist:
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
    
    def resolve_search(self, info, organization_slug, query, limit=10):
        """
        Full-text search across projects and tasks.
        Searches in project names, descriptions, task titles, and task descriptions.
        """
        try:
            organization = Organization.objects.get(slug=organization_slug)
            
            # Search projects
            projects = Project.objects.filter(
                organization=organization
            ).filter(
                Q(name__icontains=query) | Q(description__icontains=query)
            )[:limit]
            
            # Search tasks
            tasks = Task.objects.filter(
                project__organization=organization
            ).filter(
                Q(title__icontains=query) | 
                Q(description__icontains=query) |
                Q(assignee_email__icontains=query)
            ).select_related('project')[:limit]
            
            total_count = projects.count() + tasks.count()
            
            return SearchResultType(
                projects=list(projects),
                tasks=list(tasks),
                total_count=total_count
            )
        except Organization.DoesNotExist:
            return SearchResultType(projects=[], tasks=[], total_count=0)


def apply_task_filters(queryset, filter, sort_by, sort_order, limit, offset):
    """Helper function to apply filters to task queryset"""
    if filter:
        if filter.status:
            queryset = queryset.filter(status=filter.status)
        if filter.search:
            queryset = queryset.filter(
                Q(title__icontains=filter.search) | 
                Q(description__icontains=filter.search)
            )
        if filter.assignee_email:
            queryset = queryset.filter(assignee_email__icontains=filter.assignee_email)
        if filter.due_before:
            queryset = queryset.filter(due_date__lte=filter.due_before)
        if filter.due_after:
            queryset = queryset.filter(due_date__gte=filter.due_after)
    
    # Apply sorting
    if sort_by:
        order_prefix = '-' if sort_order == SortOrder.DESC else ''
        queryset = queryset.order_by(f'{order_prefix}{sort_by.value}')
    else:
        queryset = queryset.order_by('-created_at')
    
    # Apply pagination
    if offset:
        queryset = queryset[offset:]
    if limit:
        queryset = queryset[:limit]
    
    return queryset
