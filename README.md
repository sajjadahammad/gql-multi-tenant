# Multi-Tenant Project Management System

A full-stack project management application built with Django (GraphQL) and React (TypeScript).

## Screenshots

Screenshots are available in the [`demo/`](demo/) folder:
- `p1.png` - `p6.png`: Desktop views
- `pm1.png` - `pm2.png`: Mobile views

## Tech Stack

### Backend
- Django 5.2 with Graphene-Django (GraphQL)
- Django Channels (WebSocket subscriptions)
- SQLite (development) / PostgreSQL (production)
- Django CORS Headers

### Frontend
- React 19 + TypeScript
- Apollo Client 4 (GraphQL + WebSocket subscriptions)
- TailwindCSS 4
- React Router 7
- React Hook Form + Zod
- Recharts + @dnd-kit

## Features

- ✅ Multi-tenant organization support with data isolation
- ✅ Project management (CRUD) with filtering and search
- ✅ Task management with Kanban board (multiple views: board, list, table, timeline)
- ✅ Drag-and-drop task status updates
- ✅ Task comments
- ✅ Project statistics and progress tracking
- ✅ Global search across projects and tasks
- ✅ Real-time updates via WebSocket subscriptions
- ✅ SEO-friendly URLs (project names instead of IDs)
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
python manage.py makemigrations
python manage.py migrate
python manage.py runserver
```
API available at `http://localhost:8000/graphql/`

For WebSocket support, use Daphne:
```bash
daphne -b 127.0.0.1 -p 8000 config.asgi:application
```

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

- **[API Documentation](docs/API.md)** — GraphQL schema, queries, mutations, subscriptions
- **[Technical Summary](docs/TECHNICAL_SUMMARY.md)** — Architecture decisions, trade-offs, future improvements

## Project Structure

```
├── backend/
│   ├── config/           # Django settings, ASGI, routing
│   ├── core/
│   │   ├── graphql/      # Schema, queries, mutations, subscriptions, consumers
│   │   ├── middleware/   # Organization middleware
│   │   └── models/       # Django models
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── contexts/     # Auth, Toast, Organization
│   │   ├── graphql/      # Queries, mutations, subscriptions
│   │   ├── hooks/        # Custom hooks (useSubscriptions)
│   │   ├── lib/          # Utilities (apollo, logger)
│   │   ├── pages/        # Page components
│   │   └── types/        # TypeScript types
│   └── package.json
├── docs/
│   ├── API.md
│   └── TECHNICAL_SUMMARY.md
└── docker-compose.yml
```

## API Overview

### GraphQL Endpoint
`POST /graphql/`

### WebSocket Endpoint
`ws://localhost:8000/ws/graphql/`

### Queries
| Query | Description |
|-------|-------------|
| `organizations` | List all organizations |
| `organization(slug)` | Get organization by slug |
| `projects(organizationSlug, filter, sortBy)` | List projects with filtering |
| `project(id, name, organizationSlug)` | Get project by ID or name |
| `tasks(projectId, organizationSlug, filter)` | List tasks for a project |
| `allTasks(organizationSlug, filter)` | List all tasks across projects |
| `projectStats(projectId, organizationSlug)` | Get project statistics |
| `search(organizationSlug, query)` | Search projects and tasks |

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

### Subscriptions
| Subscription | Description |
|--------------|-------------|
| `taskCreated` | New task created |
| `taskUpdated` | Task updated |
| `taskDeleted` | Task deleted |
| `projectCreated` | New project created |
| `projectUpdated` | Project updated |
| `commentAdded` | New comment added |

See [API Documentation](docs/API.md) for full schema and examples.

## URL Structure

Projects are accessed by name for SEO-friendly URLs:
- `/projects/my-project-name` instead of `/projects/123`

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
VITE_WS_URL=ws://localhost:8000/ws/graphql/
```

## License

MIT
