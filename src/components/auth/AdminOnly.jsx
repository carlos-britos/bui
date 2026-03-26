import { useAuth } from '@/hooks/useAuth'

function AdminOnly({ children, fallback = null }) {
  const { isAdmin } = useAuth()
  return isAdmin ? children : fallback
}

export default AdminOnly
