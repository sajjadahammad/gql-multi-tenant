# Multi-Tenant Project Management System

A full-stack project management application built with Django (GraphQL) and React (TypeScript).

## Tech Stack

### Backend
- Django 5.2
- Graphene-Django (GraphQL)
- SQLite (development) / PostgreSQL (production)
- Django CORS Headers

### Frontend
- React 19
- TypeScript
- Apollo Client 4
- TailwindCSS 4
- React Router 7
- React Hook Form + Zod (form validation)
- Recharts (dashboard charts)
- @dnd-kit (drag and drop)

## Features

- ✅ Multi-tenant organization support with data isolation
- ✅ Project management (CRUD) with filtering and search
- ✅ Task management with Kanban board
- ✅ Drag-and-drop task status updates
- ✅ Task comments
- ✅ Project statistics and progress tracking
- ✅ Authentication (demo mode)
- ✅ Toast notifications
- ✅ Responsive design (mobile, tablet, desktop)
- ✅ Accessibility (ARIA labels, keyboard navigation)
- ✅ Form validation with real-time feedback
- ✅ Performance logging

## Getting Started

### Prerequisites

- Python 3.11+
- Node.js 18+
- npm or yarn

### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv .venv

# Activate virtual environment
# Windows:
.venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run migrations
python manage.py migrate

# Start development server
python manage.py runserver
```

The GraphQL API will be available at `http://localhost:8000/graphql/`

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend will be available at `http://localhost:5173`

## Environment Variables

### Frontend (.env)

```env
VITE_GRAPHQL_URL=http://localhost:8000/graphql/
```

## Demo Credentials

For testing purposes, use the following credentials:

- **Email:** manageproject@gmail.com
- **Password:** project@12#

You can also click the "Prefill Demo Credentials" button on the login page.

## Project Structure

```
├── backend/
│   ├── config/           # Django settings and configuration
│   ├── core/             # Main application
│   │   ├── graphql/      # GraphQL schema, queries, mutations
│   │   ├── middleware/   # Organization middleware
│   │   └── models/       # Django models
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/   # React components
│   │   │   ├── auth/     # Authentication components
│   │   │   ├── dashboard/# Dashboard components (stats, charts)
│   │   │   ├── layout/   # Layout components (sidebar, header)
│   │   │   ├── project/  # Project components
│   │   │   ├── task/     # Task components
│   │   │   └── ui/       # Reusable UI components
│   │   ├── contexts/     # React contexts (Auth, Toast, Organization)
│   │   ├── graphql/      # GraphQL queries and mutations
│   │   ├── lib/          # Utilities (apollo, logger, validations)
│   │   ├── pages/        # Page components
│   │   └── types/        # TypeScript types
│   └── package.json
└── docker-compose.yml
```

## Multi-Tenancy

The application implements organization-based multi-tenancy:

- Each organization has isolated data
- Organization context is passed via `X-Organization-Slug` header
- All queries and mutations validate organization ownership
- Users can switch between organizations

## API Documentation

### GraphQL Schema

#### Queries
- `organizations` - List all organizations
- `organization(slug)` - Get organization by slug
- `projects(organizationSlug)` - List projects for an organization
- `project(id, organizationSlug)` - Get project details with tasks
- `tasks(projectId, organizationSlug)` - List tasks for a project
- `projectStats(projectId, organizationSlug)` - Get project statistics

#### Mutations
- `createOrganization(input)` - Create new organization
- `createProject(organizationSlug, input)` - Create new project
- `updateProject(id, organizationSlug, input)` - Update project
- `deleteProject(id, organizationSlug)` - Delete project
- `createTask(projectId, organizationSlug, input)` - Create new task
- `updateTask(id, organizationSlug, input)` - Update task
- `deleteTask(id, organizationSlug)` - Delete task
- `addTaskComment(taskId, organizationSlug, content, authorEmail)` - Add comment

## Docker Setup

### Using Docker Compose

```bash
# Build and start all services
docker-compose up --build

# Run in background
docker-compose up -d

# Stop services
docker-compose down
```

### Individual Containers

```bash
# Backend
cd backend
docker build -t pm-backend .
docker run -p 8000:8000 pm-backend

# Frontend
cd frontend
docker build -t pm-frontend .
docker run -p 5173:80 pm-frontend
```

## Running Tests

### Backend Tests

```bash
cd backend
python manage.py test
```

## Form Validation

All forms use React Hook Form with Zod validation:
- Real-time validation feedback (`mode: "onChange"`)
- Accessible error messages with ARIA attributes
- Type-safe form data

## Accessibility

- Semantic HTML structure
- ARIA labels and roles
- Keyboard navigation support
- Focus management
- Screen reader friendly

## Performance Monitoring

The application includes built-in logging:
- API response time tracking
- User action logging
- Error tracking
- Debug mode in development

## License

MIT
