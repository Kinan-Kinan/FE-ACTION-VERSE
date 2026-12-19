import { Navigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '../store/authStore.js'

/**
 * Route guard khusus Panel Admin (terpisah dari auth pelanggan).
 */
export default function AdminRoute({ children }) {
  const isAdminAuthenticated = useAuthStore((s) => s.isAdminAuthenticated)
  const location = useLocation()

  if (!isAdminAuthenticated) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />
  }

  return children
}
