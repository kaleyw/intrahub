import {
  createBrowserRouter,
  RouterProvider,
  Navigate,
} from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import ProtectedRoute from './components/router/ProtectedRoute'
import AdminRoute from './components/router/AdminRoute'
import AppLayout from './components/layout/AppLayout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import EventDetail from './pages/EventDetail'
import StudentsList from './pages/StudentsList'
import StudentProfile from './pages/StudentProfile'
import Settings from './pages/Settings'

/**
 * Wraps the authenticated app shell behind both guards:
 * ProtectedRoute (must be signed in) -> AdminRoute (must be whitelisted).
 */
function AdminApp() {
  return (
    <ProtectedRoute>
      <AdminRoute>
        <AppLayout />
      </AdminRoute>
    </ProtectedRoute>
  )
}

const router = createBrowserRouter([
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/',
    element: <AdminApp />,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: 'dashboard', element: <Dashboard /> },
      { path: 'events/:id', element: <EventDetail /> },
      { path: 'students', element: <StudentsList /> },
      { path: 'students/:studentKey', element: <StudentProfile /> },
      { path: 'settings', element: <Settings /> },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
])

export default function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  )
}
