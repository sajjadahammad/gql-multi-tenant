# API Documentation

## Overview

This project uses a GraphQL API built with Django and Graphene. The API is available at:

- **Development:** `http://localhost:8000/graphql/`
- **GraphiQL Interface:** `http://localhost:8000/graphql/` (interactive playground)

## Authentication

Currently uses organization-based multi-tenancy. All requests require the `X-Organization-Slug` header for data isolation.

---

## GraphQL Schema

### Types

#### OrganizationType
```graphql
type Organization {
  id: ID!
  name: String!
  slug: String!
  contactEmail: String!
  createdAt: DateTime!
}
```

#### ProjectType
```graphql
type Project {
  id: ID!
  organization: Organization!
  name: String!
  description: String
  status: String!  # ACTIVE | COMPLETED | ON_HOLD
  dueDate: Date
  createdAt: DateTime!
  tasks: [Task]
}
```

#### TaskType
```graphql
type Task {
  id: ID!
  project: Project!
  title: String!
  description: String
  status: String!  # TODO | IN_PROGRESS | DONE
  assigneeEmail: String
  dueDate: Date
  createdAt: DateTime!
  comments: [TaskComment]
}
```

#### TaskCommentType
```graphql
type TaskComment {
  id: ID!
  task: Task!
  content: String!
  authorEmail: String!
  timestamp: DateTime!
}
```

#### ProjectStatsType
```graphql
type ProjectStats {
  totalTasks: Int!
  todoTasks: Int!
  inProgressTasks: Int!
  doneTasks: Int!
  completionRate: Float!
}
```

#### SearchResultType
```graphql
type SearchResult {
  projects: [Project]!
  tasks: [Task]!
  totalCount: Int!
}
```

---

## Queries

### organizations
List all organizations.

```graphql
query {
  organizations {
    id
    name
    slug
    contactEmail
    createdAt
  }
}
```

### organization
Get a single organization by slug.

```graphql
query GetOrganization($slug: String!) {
  organization(slug: $slug) {
    id
    name
    slug
    contactEmail
  }
}
```

### projects
List projects with filtering, sorting, and pagination.

```graphql
query GetProjects(
  $organizationSlug: String!
  $filter: ProjectFilterInput
  $sortBy: ProjectSortField
  $sortOrder: SortOrder
  $limit: Int
  $offset: Int
) {
  projects(
    organizationSlug: $organizationSlug
    filter: $filter
    sortBy: $sortBy
    sortOrder: $sortOrder
    limit: $limit
    offset: $offset
  ) {
    id
    name
    description
    status
    dueDate
    createdAt
  }
}
```

**Filter Options:**
| Field | Type | Description |
|-------|------|-------------|
| status | String | Filter by project status |
| search | String | Search in name and description |
| dueBefore | Date | Projects due before date |
| dueAfter | Date | Projects due after date |
| hasTasks | Boolean | Filter by task presence |

**Sort Fields:** `NAME`, `CREATED_AT`, `DUE_DATE`, `STATUS`

### project
Get a single project with tasks. Can query by ID or name.

```graphql
query GetProject($id: ID, $name: String, $organizationSlug: String!) {
  project(id: $id, name: $name, organizationSlug: $organizationSlug) {
    id
    name
    description
    status
    dueDate
    tasks {
      id
      title
      status
    }
  }
}
```

**Parameters:**
- `id` (optional): Project ID
- `name` (optional): Project name (case-insensitive, hyphens converted to spaces)
- `organizationSlug` (required): Organization slug

At least one of `id` or `name` must be provided.

### tasks
List tasks for a project with filtering.

```graphql
query GetTasks(
  $projectId: ID!
  $organizationSlug: String!
  $filter: TaskFilterInput
) {
  tasks(
    projectId: $projectId
    organizationSlug: $organizationSlug
    filter: $filter
  ) {
    id
    title
    description
    status
    assigneeEmail
    dueDate
    comments {
      id
      content
      authorEmail
    }
  }
}
```

**Task Filter Options:**
| Field | Type | Description |
|-------|------|-------------|
| status | String | Filter by task status |
| search | String | Search in title and description |
| assigneeEmail | String | Filter by assignee |
| dueBefore | Date | Tasks due before date |
| dueAfter | Date | Tasks due after date |

### allTasks
List all tasks across projects for an organization.

```graphql
query GetAllTasks($organizationSlug: String!, $filter: TaskFilterInput) {
  allTasks(organizationSlug: $organizationSlug, filter: $filter) {
    id
    title
    status
    project {
      id
      name
    }
  }
}
```

### projectStats
Get statistics for a project.

```graphql
query GetProjectStats($projectId: ID!, $organizationSlug: String!) {
  projectStats(projectId: $projectId, organizationSlug: $organizationSlug) {
    totalTasks
    todoTasks
    inProgressTasks
    doneTasks
    completionRate
  }
}
```

### search
Full-text search across projects and tasks.

```graphql
query Search($organizationSlug: String!, $query: String!, $limit: Int) {
  search(organizationSlug: $organizationSlug, query: $query, limit: $limit) {
    projects {
      id
      name
      description
      status
    }
    tasks {
      id
      title
      description
      status
      project {
        id
        name
      }
    }
    totalCount
  }
}
```

**Parameters:**
- `organizationSlug` (required): Organization slug
- `query` (required): Search term (case-insensitive)
- `limit` (optional): Max results per type (default: 10)

**Searches in:**
- Project names and descriptions
- Task titles, descriptions, and assignee emails

---

## Mutations

### createOrganization
Create a new organization.

```graphql
mutation CreateOrganization($input: OrganizationInput!) {
  createOrganization(input: $input) {
    organization {
      id
      name
      slug
    }
  }
}
```

**Input:**
```graphql
input OrganizationInput {
  name: String!
  slug: String        # Auto-generated from name if not provided
  contactEmail: String!
}
```

### createProject
Create a new project.

```graphql
mutation CreateProject($organizationSlug: String!, $input: ProjectInput!) {
  createProject(organizationSlug: $organizationSlug, input: $input) {
    project {
      id
      name
      status
    }
  }
}
```

**Input:**
```graphql
input ProjectInput {
  name: String!
  description: String
  status: String      # Default: ACTIVE
  dueDate: Date
}
```

### updateProject
Update an existing project.

```graphql
mutation UpdateProject($id: ID!, $organizationSlug: String!, $input: ProjectInput!) {
  updateProject(id: $id, organizationSlug: $organizationSlug, input: $input) {
    project {
      id
      name
      status
    }
  }
}
```

### deleteProject
Delete a project and all its tasks.

```graphql
mutation DeleteProject($id: ID!, $organizationSlug: String!) {
  deleteProject(id: $id, organizationSlug: $organizationSlug) {
    success
  }
}
```

### createTask
Create a new task.

```graphql
mutation CreateTask($projectId: ID!, $organizationSlug: String!, $input: TaskInput!) {
  createTask(projectId: $projectId, organizationSlug: $organizationSlug, input: $input) {
    task {
      id
      title
      status
    }
  }
}
```

**Input:**
```graphql
input TaskInput {
  title: String!
  description: String
  status: String          # Default: TODO
  assigneeEmail: String
  dueDate: Date
}
```

### updateTask
Update an existing task.

```graphql
mutation UpdateTask($id: ID!, $organizationSlug: String!, $input: TaskInput!) {
  updateTask(id: $id, organizationSlug: $organizationSlug, input: $input) {
    task {
      id
      title
      status
    }
  }
}
```

### deleteTask
Delete a task.

```graphql
mutation DeleteTask($id: ID!, $organizationSlug: String!) {
  deleteTask(id: $id, organizationSlug: $organizationSlug) {
    success
  }
}
```

### addTaskComment
Add a comment to a task.

```graphql
mutation AddTaskComment(
  $taskId: ID!
  $organizationSlug: String!
  $content: String!
  $authorEmail: String!
) {
  addTaskComment(
    taskId: $taskId
    organizationSlug: $organizationSlug
    content: $content
    authorEmail: $authorEmail
  ) {
    comment {
      id
      content
      authorEmail
      timestamp
    }
  }
}
```

---

## Subscriptions

Real-time updates are delivered via WebSocket at `ws://localhost:8000/ws/graphql/`

### taskCreated
Subscribe to new tasks in a project.

```graphql
subscription OnTaskCreated($projectId: ID!, $organizationSlug: String!) {
  taskCreated(projectId: $projectId, organizationSlug: $organizationSlug) {
    id
    title
    status
    assigneeEmail
    project {
      id
      name
    }
  }
}
```

### taskUpdated
Subscribe to task updates (status changes, edits, etc.).

```graphql
subscription OnTaskUpdated($organizationSlug: String!, $projectId: ID) {
  taskUpdated(organizationSlug: $organizationSlug, projectId: $projectId) {
    id
    title
    status
    assigneeEmail
  }
}
```

### taskDeleted
Subscribe to task deletions. Returns the deleted task ID.

```graphql
subscription OnTaskDeleted($organizationSlug: String!, $projectId: ID) {
  taskDeleted(organizationSlug: $organizationSlug, projectId: $projectId)
}
```

### projectCreated
Subscribe to new projects in the organization.

```graphql
subscription OnProjectCreated($organizationSlug: String!) {
  projectCreated(organizationSlug: $organizationSlug) {
    id
    name
    status
    dueDate
  }
}
```

### projectUpdated
Subscribe to project updates.

```graphql
subscription OnProjectUpdated($organizationSlug: String!) {
  projectUpdated(organizationSlug: $organizationSlug) {
    id
    name
    status
    dueDate
  }
}
```

### commentAdded
Subscribe to new comments on a task.

```graphql
subscription OnCommentAdded($taskId: ID!, $organizationSlug: String!) {
  commentAdded(taskId: $taskId, organizationSlug: $organizationSlug) {
    id
    content
    authorEmail
    timestamp
  }
}
```

### WebSocket Connection

Connect to the WebSocket endpoint and send subscription messages:

```javascript
// Using graphql-ws client
import { createClient } from 'graphql-ws';

const client = createClient({
  url: 'ws://localhost:8000/ws/graphql/',
});

// Subscribe to task updates
client.subscribe(
  {
    query: `subscription { taskUpdated(organizationSlug: "my-org") { id title status } }`,
  },
  {
    next: (data) => console.log('Task updated:', data),
    error: (err) => console.error('Error:', err),
    complete: () => console.log('Subscription complete'),
  }
);
```

---

## Error Handling

All mutations return descriptive error messages:

```json
{
  "errors": [
    {
      "message": "Organization with slug 'invalid-slug' not found",
      "locations": [{"line": 2, "column": 3}],
      "path": ["createProject"]
    }
  ]
}
```

Common error scenarios:
- Organization not found
- Project not found
- Task not found
- Duplicate slug on organization creation

---

## Example Requests

### cURL
```bash
curl -X POST http://localhost:8000/graphql/ \
  -H "Content-Type: application/json" \
  -H "X-Organization-Slug: my-org" \
  -d '{"query": "{ projects(organizationSlug: \"my-org\") { id name } }"}'
```

### JavaScript (Apollo Client)
```typescript
import { gql, useQuery } from '@apollo/client';

const GET_PROJECTS = gql`
  query GetProjects($organizationSlug: String!) {
    projects(organizationSlug: $organizationSlug) {
      id
      name
      status
    }
  }
`;

const { data, loading, error } = useQuery(GET_PROJECTS, {
  variables: { organizationSlug: 'my-org' }
});
```
