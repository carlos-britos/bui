import { useAuth } from '@/hooks/useAuth'

function UserOnly({ children, fallback = null }) {
  const { isAdmin } = useAuth()
  return isAdmin ? fallback : children
}

export default UserOnly
