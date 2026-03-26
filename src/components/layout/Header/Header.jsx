import { LogOut } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { ROLE_CYCLE, roleConfig as allRoleConfigs } from '@/config/roles'

function Header({ title = 'Panel de Control' }) {
  const { user, role, roleConfig, toggleRole } = useAuth()

  const getInitials = (name) => {
    return name
      .split(' ')
      .map((word) => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  const currentIndex = ROLE_CYCLE.indexOf(role)
  const nextRole = ROLE_CYCLE[(currentIndex + 1) % ROLE_CYCLE.length]
  const nextRoleLabel = allRoleConfigs[nextRole].label

  return (
    <header className="page-header">
      <h1 className="page-header__title">{title}</h1>

      <div className="page-header__actions">
        {/* Info del usuario — click para alternar rol */}
        <div
          className="page-header__user page-header__user--clickable"
          onClick={toggleRole}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              toggleRole()
            }
          }}
          title={`Cambiar a rol ${nextRoleLabel}`}
        >
          <div className="page-header__user-info">
            <span className="page-header__user-role">{roleConfig.label}</span>
            <span className="page-header__user-email">{user.email}</span>
          </div>

          <div className="page-header__user-avatar">
            <span>{getInitials(user.name)}</span>
          </div>
        </div>

        {/* Logout */}
        <button className="page-header__logout" aria-label="Cerrar sesión">
          <LogOut size={20} />
        </button>
      </div>
    </header>
  )
}

export default Header
