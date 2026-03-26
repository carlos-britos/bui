import { useAuth } from '@/hooks/useAuth'

function EmployeeOnly({ children, fallback = null }) {
  const { isEmployee } = useAuth()
  return isEmployee ? children : fallback
}

export default EmployeeOnly
