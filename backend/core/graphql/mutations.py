import graphene
from graphene_django import DjangoObjectType
from django.utils.text import slugify
from ..models import Organization, Project, Task, TaskComment
from .types import OrganizationType, ProjectType, TaskType, TaskCommentType


class OrganizationInput(graphene.InputObjectType):
    name = graphene.String(required=True)
    slug = graphene.String()
    contact_email = graphene.String(required=True)


class CreateOrganization(graphene.Mutation):
    class Arguments:
        input = OrganizationInput(required=True)
    
    organization = graphene.Field(OrganizationType)
    
    def mutate(self, info, input):
        slug = input.get('slug') or slugify(input.get('name'))
        if Organization.objects.filter(slug=slug).exists():
            raise Exception(f"Organization with slug '{slug}' already exists")
        
        organization = Organization.objects.create(
            name=input.get('name'),
            slug=slug,
            contact_email=input.get('contact_email')
        )
        return CreateOrganization(organization=organization)


class ProjectInput(graphene.InputObjectType):
    name = graphene.String(required=True)
    description = graphene.String()
    status = graphene.String()
    due_date = graphene.Date()


class TaskInput(graphene.InputObjectType):
    title = graphene.String(required=True)
    description = graphene.String()
    status = graphene.String()
    assignee_email = graphene.String()
    due_date = graphene.Date()


class CreateProject(graphene.Mutation):
    class Arguments:
        organization_slug = graphene.String(required=True)
        input = ProjectInput(required=True)
    
    project = graphene.Field(ProjectType)
    
    def mutate(self, info, organization_slug, input):
        try:
            organization = Organization.objects.get(slug=organization_slug)
            project = Project.objects.create(
                organization=organization,
                name=input.get('name'),
                description=input.get('description', ''),
                status=input.get('status', 'ACTIVE'),
                due_date=input.get('due_date')
            )
            return CreateProject(project=project)
        except Organization.DoesNotExist:
            raise Exception(f"Organization with slug '{organization_slug}' not found")


class UpdateProject(graphene.Mutation):
    class Arguments:
        id = graphene.ID(required=True)
        organization_slug = graphene.String(required=True)
        input = ProjectInput(required=True)
    
    project = graphene.Field(ProjectType)
    
    def mutate(self, info, id, organization_slug, input):
        try:
            organization = Organization.objects.get(slug=organization_slug)
            project = Project.objects.get(id=id, organization=organization)
            
            if 'name' in input:
                project.name = input['name']
            if 'description' in input:
                project.description = input.get('description', '')
            if 'status' in input:
                project.status = input['status']
            if 'due_date' in input:
                project.due_date = input.get('due_date')
            
            project.save()
            return UpdateProject(project=project)
        except Organization.DoesNotExist:
            raise Exception(f"Organization with slug '{organization_slug}' not found")
        except Project.DoesNotExist:
            raise Exception(f"Project with id '{id}' not found")


class CreateTask(graphene.Mutation):
    class Arguments:
        project_id = graphene.ID(required=True)
        organization_slug = graphene.String(required=True)
        input = TaskInput(required=True)
    
    task = graphene.Field(TaskType)
    
    def mutate(self, info, project_id, organization_slug, input):
        try:
            organization = Organization.objects.get(slug=organization_slug)
            project = Project.objects.get(id=project_id, organization=organization)
            task = Task.objects.create(
                project=project,
                title=input.get('title'),
                description=input.get('description', ''),
                status=input.get('status', 'TODO'),
                assignee_email=input.get('assignee_email'),
                due_date=input.get('due_date')
            )
            return CreateTask(task=task)
        except Organization.DoesNotExist:
            raise Exception(f"Organization with slug '{organization_slug}' not found")
        except Project.DoesNotExist:
            raise Exception(f"Project with id '{project_id}' not found")


class UpdateTask(graphene.Mutation):
    class Arguments:
        id = graphene.ID(required=True)
        organization_slug = graphene.String(required=True)
        input = TaskInput(required=True)
    
    task = graphene.Field(TaskType)
    
    def mutate(self, info, id, organization_slug, input):
        try:
            organization = Organization.objects.get(slug=organization_slug)
            task = Task.objects.get(id=id, project__organization=organization)
            
            if 'title' in input:
                task.title = input['title']
            if 'description' in input:
                task.description = input.get('description', '')
            if 'status' in input:
                task.status = input['status']
            if 'assignee_email' in input:
                task.assignee_email = input.get('assignee_email')
            if 'due_date' in input:
                task.due_date = input.get('due_date')
            
            task.save()
            return UpdateTask(task=task)
        except Organization.DoesNotExist:
            raise Exception(f"Organization with slug '{organization_slug}' not found")
        except Task.DoesNotExist:
            raise Exception(f"Task with id '{id}' not found")


class AddTaskComment(graphene.Mutation):
    class Arguments:
        task_id = graphene.ID(required=True)
        organization_slug = graphene.String(required=True)
        content = graphene.String(required=True)
        author_email = graphene.String(required=True)
    
    comment = graphene.Field(TaskCommentType)
    
    def mutate(self, info, task_id, organization_slug, content, author_email):
        try:
            organization = Organization.objects.get(slug=organization_slug)
            task = Task.objects.get(id=task_id, project__organization=organization)
            comment = TaskComment.objects.create(
                task=task,
                content=content,
                author_email=author_email
            )
            return AddTaskComment(comment=comment)
        except Organization.DoesNotExist:
            raise Exception(f"Organization with slug '{organization_slug}' not found")
        except Task.DoesNotExist:
            raise Exception(f"Task with id '{task_id}' not found")


class DeleteProject(graphene.Mutation):
    class Arguments:
        id = graphene.ID(required=True)
        organization_slug = graphene.String(required=True)
    
    success = graphene.Boolean()
    
    def mutate(self, info, id, organization_slug):
        try:
            organization = Organization.objects.get(slug=organization_slug)
            project = Project.objects.get(id=id, organization=organization)
            project.delete()
            return DeleteProject(success=True)
        except Organization.DoesNotExist:
            raise Exception(f"Organization with slug '{organization_slug}' not found")
        except Project.DoesNotExist:
            raise Exception(f"Project with id '{id}' not found")


class DeleteTask(graphene.Mutation):
    class Arguments:
        id = graphene.ID(required=True)
        organization_slug = graphene.String(required=True)
    
    success = graphene.Boolean()
    
    def mutate(self, info, id, organization_slug):
        try:
            organization = Organization.objects.get(slug=organization_slug)
            task = Task.objects.get(id=id, project__organization=organization)
            task.delete()
            return DeleteTask(success=True)
        except Organization.DoesNotExist:
            raise Exception(f"Organization with slug '{organization_slug}' not found")
        except Task.DoesNotExist:
            raise Exception(f"Task with id '{id}' not found")


class Mutation(graphene.ObjectType):
    create_organization = CreateOrganization.Field()
    create_project = CreateProject.Field()
    update_project = UpdateProject.Field()
    delete_project = DeleteProject.Field()
    create_task = CreateTask.Field()
    update_task = UpdateTask.Field()
    delete_task = DeleteTask.Field()
    add_task_comment = AddTaskComment.Field()
