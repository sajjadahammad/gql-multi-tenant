from django.test import TestCase, Client
from django.urls import reverse
from .models import Organization, Project, Task, TaskComment
import json


class OrganizationModelTest(TestCase):
    """Test Organization model"""

    def test_create_organization(self):
        """Test creating an organization"""
        org = Organization.objects.create(
            name="Test Organization",
            slug="test-org",
            contact_email="test@example.com"
        )
        self.assertEqual(org.name, "Test Organization")
        self.assertEqual(org.slug, "test-org")
        self.assertEqual(str(org), "Test Organization")

    def test_organization_slug_unique(self):
        """Test that organization slugs are unique"""
        Organization.objects.create(
            name="Org 1",
            slug="unique-slug",
            contact_email="org1@example.com"
        )
        with self.assertRaises(Exception):
            Organization.objects.create(
                name="Org 2",
                slug="unique-slug",
                contact_email="org2@example.com"
            )


class ProjectModelTest(TestCase):
    """Test Project model"""

    def setUp(self):
        self.org = Organization.objects.create(
            name="Test Org",
            slug="test-org",
            contact_email="test@example.com"
        )

    def test_create_project(self):
        """Test creating a project"""
        project = Project.objects.create(
            organization=self.org,
            name="Test Project",
            description="A test project",
            status="ACTIVE"
        )
        self.assertEqual(project.name, "Test Project")
        self.assertEqual(project.organization, self.org)
        self.assertEqual(project.status, "ACTIVE")

    def test_project_cascade_delete(self):
        """Test that deleting an organization deletes its projects"""
        Project.objects.create(
            organization=self.org,
            name="Test Project",
            status="ACTIVE"
        )
        self.assertEqual(Project.objects.count(), 1)
        self.org.delete()
        self.assertEqual(Project.objects.count(), 0)


class TaskModelTest(TestCase):
    """Test Task model"""

    def setUp(self):
        self.org = Organization.objects.create(
            name="Test Org",
            slug="test-org",
            contact_email="test@example.com"
        )
        self.project = Project.objects.create(
            organization=self.org,
            name="Test Project",
            status="ACTIVE"
        )

    def test_create_task(self):
        """Test creating a task"""
        task = Task.objects.create(
            project=self.project,
            title="Test Task",
            description="A test task",
            status="TODO"
        )
        self.assertEqual(task.title, "Test Task")
        self.assertEqual(task.project, self.project)
        self.assertEqual(task.status, "TODO")

    def test_task_status_choices(self):
        """Test task status choices"""
        task = Task.objects.create(
            project=self.project,
            title="Test Task",
            status="IN_PROGRESS"
        )
        self.assertEqual(task.status, "IN_PROGRESS")
        
        task.status = "DONE"
        task.save()
        self.assertEqual(task.status, "DONE")


class TaskCommentModelTest(TestCase):
    """Test TaskComment model"""

    def setUp(self):
        self.org = Organization.objects.create(
            name="Test Org",
            slug="test-org",
            contact_email="test@example.com"
        )
        self.project = Project.objects.create(
            organization=self.org,
            name="Test Project",
            status="ACTIVE"
        )
        self.task = Task.objects.create(
            project=self.project,
            title="Test Task",
            status="TODO"
        )

    def test_create_comment(self):
        """Test creating a task comment"""
        comment = TaskComment.objects.create(
            task=self.task,
            content="This is a test comment",
            author_email="author@example.com"
        )
        self.assertEqual(comment.content, "This is a test comment")
        self.assertEqual(comment.task, self.task)


class GraphQLAPITest(TestCase):
    """Test GraphQL API endpoints"""

    def setUp(self):
        self.client = Client()
        self.org = Organization.objects.create(
            name="Test Org",
            slug="test-org",
            contact_email="test@example.com"
        )
        self.project = Project.objects.create(
            organization=self.org,
            name="Test Project",
            description="Test description",
            status="ACTIVE"
        )

    def test_graphql_endpoint_exists(self):
        """Test that GraphQL endpoint is accessible"""
        response = self.client.get('/graphql/')
        # GraphQL endpoint should return 400 for GET without query
        # or 200 with GraphiQL interface
        self.assertIn(response.status_code, [200, 400])

    def test_query_organizations(self):
        """Test querying organizations"""
        query = '''
        query {
            organizations {
                id
                name
                slug
            }
        }
        '''
        response = self.client.post(
            '/graphql/',
            json.dumps({'query': query}),
            content_type='application/json'
        )
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.content)
        self.assertIn('data', data)
        self.assertIn('organizations', data['data'])
        self.assertEqual(len(data['data']['organizations']), 1)
        self.assertEqual(data['data']['organizations'][0]['slug'], 'test-org')

    def test_query_projects(self):
        """Test querying projects for an organization"""
        query = '''
        query GetProjects($organizationSlug: String!) {
            projects(organizationSlug: $organizationSlug) {
                id
                name
                status
            }
        }
        '''
        response = self.client.post(
            '/graphql/',
            json.dumps({
                'query': query,
                'variables': {'organizationSlug': 'test-org'}
            }),
            content_type='application/json'
        )
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.content)
        self.assertIn('data', data)
        self.assertEqual(len(data['data']['projects']), 1)
        self.assertEqual(data['data']['projects'][0]['name'], 'Test Project')

    def test_create_project_mutation(self):
        """Test creating a project via mutation"""
        mutation = '''
        mutation CreateProject($organizationSlug: String!, $input: ProjectInput!) {
            createProject(organizationSlug: $organizationSlug, input: $input) {
                project {
                    id
                    name
                    status
                }
            }
        }
        '''
        response = self.client.post(
            '/graphql/',
            json.dumps({
                'query': mutation,
                'variables': {
                    'organizationSlug': 'test-org',
                    'input': {
                        'name': 'New Project',
                        'description': 'New project description',
                        'status': 'ACTIVE'
                    }
                }
            }),
            content_type='application/json'
        )
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.content)
        self.assertIn('data', data)
        self.assertEqual(data['data']['createProject']['project']['name'], 'New Project')
        self.assertEqual(Project.objects.count(), 2)

    def test_create_task_mutation(self):
        """Test creating a task via mutation"""
        mutation = '''
        mutation CreateTask($projectId: ID!, $organizationSlug: String!, $input: TaskInput!) {
            createTask(projectId: $projectId, organizationSlug: $organizationSlug, input: $input) {
                task {
                    id
                    title
                    status
                }
            }
        }
        '''
        response = self.client.post(
            '/graphql/',
            json.dumps({
                'query': mutation,
                'variables': {
                    'projectId': str(self.project.id),
                    'organizationSlug': 'test-org',
                    'input': {
                        'title': 'New Task',
                        'description': 'Task description',
                        'status': 'TODO'
                    }
                }
            }),
            content_type='application/json'
        )
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.content)
        self.assertIn('data', data)
        self.assertEqual(data['data']['createTask']['task']['title'], 'New Task')

    def test_organization_isolation(self):
        """Test that projects are isolated by organization"""
        # Create another organization
        other_org = Organization.objects.create(
            name="Other Org",
            slug="other-org",
            contact_email="other@example.com"
        )
        Project.objects.create(
            organization=other_org,
            name="Other Project",
            status="ACTIVE"
        )

        # Query projects for test-org should only return 1 project
        query = '''
        query GetProjects($organizationSlug: String!) {
            projects(organizationSlug: $organizationSlug) {
                id
                name
            }
        }
        '''
        response = self.client.post(
            '/graphql/',
            json.dumps({
                'query': query,
                'variables': {'organizationSlug': 'test-org'}
            }),
            content_type='application/json'
        )
        data = json.loads(response.content)
        self.assertEqual(len(data['data']['projects']), 1)
        self.assertEqual(data['data']['projects'][0]['name'], 'Test Project')


class HealthCheckTest(TestCase):
    """Test API health"""

    def test_graphql_health(self):
        """Test GraphQL endpoint health"""
        client = Client()
        query = '{ __schema { types { name } } }'
        response = client.post(
            '/graphql/',
            json.dumps({'query': query}),
            content_type='application/json'
        )
        self.assertEqual(response.status_code, 200)
