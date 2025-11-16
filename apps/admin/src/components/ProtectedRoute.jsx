import { Navigate } from 'react-router-dom'
import { authService } from '../utils/auth'

export default function ProtectedRoute({ children }) {
  const isAuthenticated = authService.isAuthenticated()
  const isAdmin = authService.isAdmin()

  if (!isAuthenticated || !isAdmin) {
    return <Navigate to="/login" replace />
  }

  return children
}

