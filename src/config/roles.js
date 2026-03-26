export const ROLES = {
  ADMIN: 'ADMIN',
  USER: 'USER',
  EMPLOYEE: 'EMPLOYEE',
}

// Orden de ciclo para toggleRole: ADMIN → USER → EMPLOYEE → ADMIN
export const ROLE_CYCLE = [ROLES.ADMIN, ROLES.USER, ROLES.EMPLOYEE]

export const roleConfig = {
  [ROLES.ADMIN]: {
    label: 'Admin',
    user: {
      name: 'Carlos',
      email: 'ctoffalo92@gmail.com',
    },
    sidebarItems: [
      'productos',
      'precios',
      'clientes',
      'usuarios',
      'pedidos',
      'eventos',
      'cobros',
    ],
  },
  [ROLES.USER]: {
    label: 'Usuario',
    user: {
      name: 'María López',
      email: 'maria.lopez@empresa.com',
    },
    sidebarItems: [
      'productos',
      'precios',
      'pedidos',
      'eventos',
      'cobros',
    ],
  },
  [ROLES.EMPLOYEE]: {
    label: 'Empleado',
    user: {
      name: 'Juan Pérez',
      email: 'juan.perez@zisha.com.ar',
    },
    sidebarItems: [
      'productos',
      'eventos',
    ],
  },
}

// Rutas que requieren rol ADMIN
export const adminOnlyRoutes = ['/usuarios', '/clientes']
