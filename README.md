# TaskFlow — React Frontend

TaskFlow is a role-based project and task management application. This repository provides the React interface for the Laravel API and displays task status changes produced by the separate Django overdue worker.

## Stack

React, TypeScript, Vite, Tailwind CSS, React Router, TanStack Query, Axios, React Hook Form, Zod, Lucide and Sonner. Node.js 26 and npm 11 were used locally.

## Local setup (Windows PowerShell)

Start the Laravel API and configure its database before starting the frontend.

```powershell
npm.cmd ci
Copy-Item .env.example .env
```

Set `.env`:

```dotenv
VITE_API_URL=http://127.0.0.1:8000
VITE_APP_NAME=TaskFlow
```

```powershell
npm.cmd run dev
```

Open `http://127.0.0.1:5173`. Use `127.0.0.1` consistently for both local services, rather than mixing it with `localhost`, because authentication uses stateful cookies.

## Features

- Login, registration, logout, protected routes and role-based navigation.
- Dashboard with live project and task statistics.
- Project list, search, pagination, project details and admin creation/editing/deletion of empty projects.
- Project task list, assignment and task creation with priority and deadline.
- Global task list, status filtering, Start, Mark Done and admin-only overdue closure.
- Loading, error and empty states; responsive layout.

Task editing is available through the Laravel API; this frontend intentionally focuses on the assignment's essential screens and status actions.

## Demo access

| Role | Email |
|---|---|
| Administrator | `admin@example.com` |
| Regular user | `user@example.com` |

Demo passwords are supplied separately in the assignment submission. The accounts must be provisioned in the API's database. The administrator can manage projects and tasks; the regular user can see assigned tasks and perform permitted status updates.

## Build and lint

```powershell
npm.cmd run build
npm.cmd run lint
```

Production build output is in `dist/`. Configure `VITE_API_URL` at build time, serve the built files through an HTTPS static host, and configure SPA route fallback to `index.html`. The Laravel backend must allow the actual frontend origin and use compatible stateful cookie/CSRF settings. Prefer a same-site deployment or same-origin reverse proxy.

## Manual acceptance tests

1. Sign in as administrator; create a project and assign a future-due task to the demo user.
2. Sign in as regular user; verify assigned visibility, start the task and mark it done. Verify admin-only controls/routes are unavailable.
3. Create another task with a short future deadline. After the Django scheduled run, verify it becomes overdue, cannot restart, and can only be closed by an administrator.
4. Verify empty-project deletion works and projects with tasks cannot be deleted.