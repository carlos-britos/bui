import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Armchair, DollarSign, Users, UserCog, FileText, Calendar, Wallet } from 'lucide-react'
import SidebarItem from './SidebarItem'
import logoLight from '../../../assets/images/logo/logo-light.png'
import { useAuth } from '@/hooks/useAuth'

const menuItems = [
  { key: 'productos', icon: Armchair, label: 'Productos', to: '/productos' },
  { key: 'precios', icon: DollarSign, label: 'Precios', to: '/precios' },
  { key: 'clientes', icon: Users, label: 'Clientes', to: '/clientes' },
  { key: 'usuarios', icon: UserCog, label: 'Usuarios', to: '/usuarios' },
  { key: 'pedidos', icon: FileText, label: 'Pedidos', to: '/pedidos' },
  { key: 'eventos', icon: Calendar, label: 'Eventos', to: '/eventos' },
  { key: 'cobros', icon: Wallet, label: 'Pagos', to: '/cobros' },
]

function Sidebar({ collapsed = false, onToggle }) {
  const { roleConfig } = useAuth()
  const visibleItems = menuItems.filter((item) =>
    roleConfig.sidebarItems.includes(item.key)
  )

  return (
    <aside className={`sidebar ${collapsed ? 'sidebar--collapsed' : ''}`}>
      {/* Logo */}
      <Link to="/" className="sidebar__logo">
        <img
          src={logoLight}
          alt="Zisha Rental"
          className="sidebar__logo-image"
        />
      </Link>

      {/* Navigation */}
      <nav className="sidebar__nav">
        {visibleItems.map((item) => (
          <SidebarItem
            key={item.to}
            icon={item.icon}
            label={item.label}
            to={item.to}
            badge={item.badge}
            collapsed={collapsed}
          />
        ))}
      </nav>

      {/* Toggle button */}
      <button
        className="sidebar__toggle"
        onClick={onToggle}
        aria-label={collapsed ? 'Expandir menú' : 'Colapsar menú'}
      >
        {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
      </button>
    </aside>
  )
}

export default Sidebar
