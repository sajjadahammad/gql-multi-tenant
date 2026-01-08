# Multi-Tenant Project Management System

A full-stack project management application built with Django (GraphQL) and React (TypeScript).

## Tech Stack

### Backend
- Django 5.2 with Graphene-Django (GraphQL)
- SQLite (development) / PostgreSQL (production)
- Django CORS Headers

### Frontend
- React 19 + TypeScript
- Apollo Client 4 (GraphQL)
- TailwindCSS 4
- React Router 7
- React Hook Form + Zod
- Recharts + @dnd-kit

## Features

- ✅ Multi-tenant organization support with data isolation
- ✅ Project management (CRUD) with filtering and search
- ✅ Task management with Kanban board
- ✅ Drag-and-drop task status updates
- ✅ Task comments
- ✅ Project statistics and progress tracking
- ✅ Responsive design (mobile, tablet, desktop)
- ✅ Accessibility (ARIA labels, keyboard navigation)
- ✅ Form validation with real-time feedback

## Quick Start

### Prerequisites
- Python 3.11+
- Node.js 18+

### Backend
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate        # Windows
# source .venv/bin/activate   # macOS/Linux
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```
API available at `http://localhost:8000/graphql/`

### Frontend
```bash
cd frontend
npm install
npm run dev
```
App available at `http://localhost:5173`

### Docker
```bash
docker-compose up --build
```

## Demo Credentials

- **Email:** manageproject@gmail.com
- **Password:** project@12#

## Documentation

- **[API Documentation](docs/API.md)** — GraphQL schema, queries, mutations, and examples
- **[Technical Summary](docs/TECHNICAL_SUMMARY.md)** — Architecture decisions, trade-offs, and future improvements

## Project Structure

```
├── backend/
│   ├── config/           # Django settings
│   ├── core/
│   │   ├── graphql/      # Schema, queries, mutations
│   │   ├── middleware/   # Organization middleware
│   │   └── models/       # Django models
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── contexts/     # Auth, Toast, Organization
│   │   ├── graphql/      # Queries and mutations
│   │   ├── lib/          # Utilities
│   │   ├── pages/        # Page components
│   │   └── types/        # TypeScript types
│   └── package.json
├── docs/
│   ├── API.md            # API documentation
│   └── TECHNICAL_SUMMARY.md
└── docker-compose.yml
```

## API Overview

### GraphQL Endpoint
`POST /graphql/`

### Queries
| Query | Description |
|-------|-------------|
| `organizations` | List all organizations |
| `organization(slug)` | Get organization by slug |
| `projects(organizationSlug, filter, sortBy)` | List projects with filtering |
| `project(id, organizationSlug)` | Get project with tasks |
| `tasks(projectId, organizationSlug, filter)` | List tasks for a project |
| `allTasks(organizationSlug, filter)` | List all tasks across projects |
| `projectStats(projectId, organizationSlug)` | Get project statistics |

### Mutations
| Mutation | Description |
|----------|-------------|
| `createOrganization(input)` | Create organization |
| `createProject(organizationSlug, input)` | Create project |
| `updateProject(id, organizationSlug, input)` | Update project |
| `deleteProject(id, organizationSlug)` | Delete project |
| `createTask(projectId, organizationSlug, input)` | Create task |
| `updateTask(id, organizationSlug, input)` | Update task |
| `deleteTask(id, organizationSlug)` | Delete task |
| `addTaskComment(taskId, organizationSlug, content, authorEmail)` | Add comment |

See [API Documentation](docs/API.md) for full schema and examples.

## Multi-Tenancy

Organization-based data isolation:
- Each organization has isolated data
- Organization context via `X-Organization-Slug` header
- All queries validate organization ownership

## Running Tests

```bash
# Frontend
cd frontend && npm test

# Backend
cd backend && python manage.py test
```

## Environment Variables

### Frontend (.env)
```env
VITE_GRAPHQL_URL=http://localhost:8000/graphql/
```

## License

MIT
