import {
  Routes,
  Route,
  Navigate,
  Link,
} from 'react-router'

import { ShieldCheck } from 'lucide-react'

import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import Dashboard from './pages/Dashboard'
import ProjectsList from './pages/projects/ProjectsList'
import CreateProject from './pages/projects/CreateProject'
import ProjectDetails from './pages/projects/ProjectDetails'
import EditProject from './pages/projects/EditProject'
import CreateTask from './pages/tasks/CreateTask'
import Tasks from './pages/tasks/Tasks'

import AppLayout from './layouts/AppLayout'

import { ProtectedRoute } from './routes/ProtectedRoute'
import { RoleRoute } from './routes/RoleRoute'

function AdminAccessTest() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">

      <ShieldCheck
        size={56}
        className="mx-auto text-emerald-600"
      />

      <h1 className="mt-5 text-2xl font-bold text-slate-900">
        Admin Access Granted
      </h1>

      <p className="mt-3 text-sm text-slate-500">
        Your account has administrator permissions.
      </p>

      <Link
        to="/dashboard"
        className="mt-6 inline-flex rounded-lg bg-brand-600 px-5 py-3 text-sm font-medium text-white"
      >
        Back to Dashboard
      </Link>

    </div>
  )
}

function App() {
  return (
    <Routes>

      {/* Public routes */}

      <Route
        path="/login"
        element={<Login />}
      />

      <Route
        path="/register"
        element={<Register />}
      />

      {/* Authenticated routes */}

      <Route element={<ProtectedRoute />}>

        {/* Shared application layout */}

        <Route element={<AppLayout />}>

          <Route
            path="/dashboard"
            element={<Dashboard />}
          />

          {/* Project routes */}

          <Route
            path="/projects"
            element={<ProjectsList />}
          />

          <Route
            path="/projects/:projectId"
            element={<ProjectDetails />}
          />

          {/* Task routes */}

          <Route
            path="/tasks"
            element={<Tasks />}
          />

          {/* Admin-only routes */}

          <Route
            element={
              <RoleRoute allowedRoles={['ADMIN']} />
            }
          >

            <Route
              path="/projects/new"
              element={<CreateProject />}
            />

            <Route
              path="/projects/:projectId/edit"
              element={<EditProject />}
            />

            <Route
              path="/projects/:projectId/tasks/new"
              element={<CreateTask />}
            />

            <Route
              path="/admin/access-test"
              element={<AdminAccessTest />}
            />

          </Route>

        </Route>

      </Route>

      {/* Default route */}

      <Route
        path="/"
        element={
          <Navigate to="/dashboard" replace />
        }
      />

      {/* Unknown routes */}

      <Route
        path="*"
        element={
          <Navigate to="/dashboard" replace />
        }
      />

    </Routes>
  )
}

export default App