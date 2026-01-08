# Technical Summary

## Architecture Overview

This is a full-stack multi-tenant project management application with a clear separation between frontend and backend.

```
┌─────────────────┐     GraphQL      ┌─────────────────┐
│   React SPA     │ ◄──────────────► │  Django API     │
│   (TypeScript)  │                  │  (Graphene)     │
│   Apollo Client │                  │                 │
└─────────────────┘                  └────────┬────────┘
                                              │
                                     ┌────────▼────────┐
                                     │    SQLite       │
                                     │  (PostgreSQL    │
                                     │   in prod)      │
                                     └─────────────────┘
```

---

## Key Technical Decisions

### 1. GraphQL over REST

**Decision:** Use GraphQL with Graphene-Django instead of Django REST Framework.

**Rationale:**
- Flexible querying — clients request exactly what they need
- Single endpoint simplifies API management
- Built-in type system provides self-documenting API
- Efficient for complex nested data (projects → tasks → comments)
- GraphiQL provides excellent developer experience

**Trade-offs:**
- Steeper learning curve for teams unfamiliar with GraphQL
- Caching is more complex than REST
- File uploads require additional configuration

### 2. Multi-Tenancy via Organization Slug

**Decision:** Implement tenant isolation using organization slugs passed via HTTP headers.

**Rationale:**
- Simple to implement and understand
- No database-level multi-tenancy complexity
- Easy to switch organizations in the UI
- All queries/mutations validate organization ownership

**Trade-offs:**
- Requires careful validation in every resolver
- No database-level isolation (shared tables)
- Header-based approach requires middleware setup

### 3. Apollo Client for State Management

**Decision:** Use Apollo Client as the primary state management solution.

**Rationale:**
- Integrated caching reduces redundant API calls
- Automatic cache updates after mutations
- Built-in loading/error states
- Optimistic UI updates for better UX

**Trade-offs:**
- Bundle size (~40KB gzipped)
- Cache invalidation can be tricky
- Overkill for simple applications

### 4. SQLite for Development

**Decision:** Use SQLite in development, PostgreSQL in production.

**Rationale:**
- Zero configuration for local development
- Fast setup for new developers
- Sufficient for development and testing
- Easy migration path to PostgreSQL


### 5. Tailwind CSS 4

**Decision:** Use Tailwind CSS for styling.

**Rationale:**
- Rapid UI development with utility classes
- Consistent design system
- Small production bundle (purges unused styles)
- Excellent responsive design support


### 6. React Hook Form + Zod

**Decision:** Use React Hook Form with Zod for form handling and validation.

**Rationale:**
- Minimal re-renders (uncontrolled components)
- Type-safe validation with Zod
- Excellent TypeScript integration
- Small bundle size


### 7. @dnd-kit for Drag and Drop

**Decision:** Use @dnd-kit instead of react-beautiful-dnd.

**Rationale:**
- Modern, actively maintained
- Better accessibility support
- Smaller bundle size
- More flexible API


---

## Data Model

```
Organization (1) ──────► (N) Project (1) ──────► (N) Task (1) ──────► (N) TaskComment
     │                         │                      │
     │                         │                      │
   slug (unique)            status:                status:
   contactEmail             - ACTIVE               - TODO
                            - COMPLETED            - IN_PROGRESS
                            - ON_HOLD              - DONE
```

### Database Indexes
- `organizations.slug` — Fast organization lookup
- `projects.organization_id + status` — Filtered project queries
- `tasks.project_id + status` — Filtered task queries
- `task_comments.task_id + timestamp` — Comment ordering

---

## Security Considerations

### Current Implementation
- CORS configured for specific origins
- CSRF protection (disabled for GraphQL endpoint)
- Organization-level data isolation
- Email validation on models

### Production Recommendations
- [ ] Implement proper authentication (JWT/Session)
- [ ] Add rate limiting
- [ ] Enable CSRF for GraphQL mutations
- [ ] Use environment variables for secrets
- [ ] Add input sanitization
- [ ] Implement audit logging

---

## Performance Optimizations

### Backend
- Database indexes on frequently queried fields
- Pagination support (limit/offset)
- Efficient Django ORM queries with `select_related`

### Frontend
- Apollo Client caching
- React.memo for expensive components
- Lazy loading for routes (potential improvement)
- Optimistic UI updates

---

## Future Improvements

### High Priority
1. **Authentication System** — Implement JWT-based auth with user management
2. **File Attachments** — Add file upload support for tasks
3. **User Roles** — Implement role-based access control (Admin, Member, Viewer)

### Medium Priority
5. **Search Enhancement** — Full-text search with PostgreSQL
6. **Activity Feed** — Track and display user actions
7. **Email Notifications** — Task assignments, due date reminders
8. **Export/Import** — CSV/JSON export for projects and tasks
9. **Recurring Tasks** — Support for repeating tasks

### Low Priority
10. **Dark Mode** — Theme switching support
11. **Keyboard Shortcuts** — Power user features
12. **Mobile App** — React Native companion app
13. **Integrations** — Slack, GitHub, calendar sync
14. **Analytics Dashboard** — Team productivity metrics

---

## Known Limitations

1. **No Authentication** — Currently uses demo credentials only
2. **SQLite in Dev** — Some PostgreSQL features unavailable
3. **No File Uploads** — Task attachments not supported
4. **Single Database** — No read replicas or sharding
5. **In-Memory Channel Layer** — Use Redis for production WebSocket scaling

---

## Development Workflow

```bash
# Backend
cd backend
python -m venv .venv
source .venv/bin/activate  # or .venv\Scripts\activate on Windows
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver

# Frontend
cd frontend
npm install
npm run dev

# Testing
cd frontend && npm test
cd backend && python manage.py test

# Docker
docker-compose up --build
```

---

## Dependencies Summary

### Backend (Python 3.11+)
| Package | Version | Purpose |
|---------|---------|---------|
| Django | 5.2.10 | Web framework |
| graphene-django | 3.2.0 | GraphQL integration |
| django-cors-headers | 4.6.0 | CORS handling |
| channels | 4.0.0 | WebSocket support (future) |

### Frontend (Node 18+)
| Package | Version | Purpose |
|---------|---------|---------|
| React | 19.2.0 | UI framework |
| Apollo Client | 4.0.11 | GraphQL client |
| Tailwind CSS | 4.1.18 | Styling |
| React Router | 7.11.0 | Routing |
| React Hook Form | 7.70.0 | Form handling |
| Zod | 4.3.5 | Validation |
| @dnd-kit | 6.3.1 | Drag and drop |
| Recharts | 3.6.0 | Charts |
