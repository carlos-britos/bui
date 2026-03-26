import { useState } from 'react'
import { AuthContext } from './authContextDef'
import { ROLES, ROLE_CYCLE, roleConfig } from '@/config/roles'

const STORAGE_KEY = 'zisha-mockup-role'

function getInitialRole() {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (stored && roleConfig[stored]) return stored
  return ROLES.ADMIN
}

export function AuthProvider({ children }) {
  const [role, setRole] = useState(getInitialRole)

  const toggleRole = () => {
    const currentIndex = ROLE_CYCLE.indexOf(role)
    const nextIndex = (currentIndex + 1) % ROLE_CYCLE.length
    const next = ROLE_CYCLE[nextIndex]
    localStorage.setItem(STORAGE_KEY, next)
    setRole(next)
  }

  const config = roleConfig[role]

  const value = {
    role,
    user: config.user,
    isAdmin: role === ROLES.ADMIN,
    isEmployee: role === ROLES.EMPLOYEE,
    toggleRole,
    roleConfig: config,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
