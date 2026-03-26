import { Navigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'

function AdminRoute({ children }) {
  const { isAdmin } = useAuth()
  if (!isAdmin) return <Navigate to="/" replace />
  return children
}

export default AdminRoute
