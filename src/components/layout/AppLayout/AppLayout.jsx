import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Header from '../Header'
import Sidebar from '../Sidebar'
import DesignSystemSidebar from '../DesignSystemSidebar'

// Mapeo de rutas a títulos
const routeTitles = {
  '/': 'Panel de Control',
  '/productos': 'Productos',
  '/precios': 'Precios',
  '/clientes': 'Clientes',
  '/usuarios': 'Usuarios',
  '/pedidos': 'Pedidos',
  '/eventos': 'Eventos',
  '/cobros': 'Pagos',
  '/design-system': 'Design System',
}

// Función para obtener el título basado en la ruta
function getPageTitle(pathname) {
  // Primero intenta match exacto
  if (routeTitles[pathname]) {
    return routeTitles[pathname]
  }

  // Luego intenta match parcial para rutas con parámetros
  if (pathname.startsWith('/productos/')) return 'Detalle de Producto'
  if (pathname.startsWith('/clientes/')) return 'Detalle de Cliente'
  if (pathname.startsWith('/pedidos/')) return 'Detalle de Pedido'

  return 'Panel de Control'
}

function AppLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const location = useLocation()
  const pageTitle = getPageTitle(location.pathname)
  const isDesignSystem = location.pathname === '/design-system'

  return (
    <div className={`app-layout ${sidebarCollapsed ? 'app-layout--sidebar-collapsed' : ''} ${isDesignSystem ? 'app-layout--design-system' : ''}`}>
      {isDesignSystem ? (
        <DesignSystemSidebar />
      ) : (
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        />
      )}
      <div className="app-layout__main">
        <Header title={pageTitle} />
        <main className="app-layout__content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AppLayout
