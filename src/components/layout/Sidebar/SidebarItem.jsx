import { NavLink } from 'react-router-dom'

function SidebarItem({ icon: Icon, label, to, badge, collapsed = false, end = false }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `sidebar-item ${isActive ? 'sidebar-item--active' : ''} ${collapsed ? 'sidebar-item--collapsed' : ''}`
      }
      title={collapsed ? label : undefined}
    >
      <span className="sidebar-item__icon">
        <Icon size={20} />
      </span>
      {!collapsed && (
        <>
          <span className="sidebar-item__label">{label}</span>
          {badge && <span className="sidebar-item__badge">{badge}</span>}
        </>
      )}
      {collapsed && badge && (
        <span className="sidebar-item__badge sidebar-item__badge--collapsed">{badge}</span>
      )}
    </NavLink>
  )
}

export default SidebarItem
