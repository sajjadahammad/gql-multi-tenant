import graphene
from graphene_django import DjangoObjectType
from ..models import Organization, Project, Task, TaskComment


class OrganizationType(DjangoObjectType):
    class Meta:
        model = Organization
        fields = ('id', 'name', 'slug', 'contact_email', 'created_at')


class ProjectType(DjangoObjectType):
    class Meta:
        model = Project
        fields = ('id', 'organization', 'name', 'description', 'status', 'due_date', 'created_at')
    
    tasks = graphene.List(lambda: TaskType)
    
    def resolve_tasks(self, info):
        return self.tasks.all()


class TaskType(DjangoObjectType):
    class Meta:
        model = Task
        fields = ('id', 'project', 'title', 'description', 'status', 'assignee_email', 'due_date', 'created_at')
    
    comments = graphene.List(lambda: TaskCommentType)
    
    def resolve_comments(self, info):
        return self.comments.all()


class TaskCommentType(DjangoObjectType):
    class Meta:
        model = TaskComment
        fields = ('id', 'task', 'content', 'author_email', 'timestamp')


class ProjectStatsType(graphene.ObjectType):
    total_tasks = graphene.Int()
    todo_tasks = graphene.Int()
    in_progress_tasks = graphene.Int()
    done_tasks = graphene.Int()
    completion_rate = graphene.Float()


class SearchResultType(graphene.ObjectType):
    """Unified search result containing projects and tasks."""
    projects = graphene.List(ProjectType)
    tasks = graphene.List(TaskType)
    total_count = graphene.Int()
