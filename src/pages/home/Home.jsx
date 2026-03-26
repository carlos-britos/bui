import {
  ShoppingCart,
  CalendarDays,
  Wallet,
  Package,
  Tags,
  UserPlus,
  ShieldCheck
} from 'lucide-react'
import QuickAccessCard from '@/components/ui/QuickAccessCard/QuickAccessCard'
import { useAuth } from '@/hooks/useAuth'

function Home() {
  const { isAdmin, isEmployee, user } = useAuth()

  const operativeLinks = [
    ...(!isEmployee ? [{
      icon: ShoppingCart,
      title: 'Pedidos',
      description: 'Crea órdenes y gestiona el flujo de alquileres.',
      to: '/pedidos'
    }] : []),
    {
      icon: CalendarDays,
      title: 'Eventos',
      description: 'Calendario de entregas y retiros programados.',
      to: '/eventos'
    },
    ...(!isEmployee ? [{
      icon: Wallet,
      title: 'Cobros',
      description: 'Registro de pagos y control de deudas.',
      to: '/cobros'
    }] : [])
  ]

  const catalogLinks = [
    {
      icon: Package,
      title: 'Productos',
      description: isEmployee
        ? 'Consultar catálogo y disponibilidad.'
        : 'Gestionar stock, categorías y estados.',
      to: '/productos'
    },
    ...(!isEmployee ? [{
      icon: Tags,
      title: 'Lista de Precios',
      description: 'Actualiza tarifas de alquiler y depósitos.',
      to: '/precios'
    }] : []),
    ...(isAdmin ? [
      {
        icon: UserPlus,
        title: 'Clientes',
        description: 'Base de datos de contactos y recurrencia.',
        to: '/clientes'
      },
      {
        icon: ShieldCheck,
        title: 'Usuarios',
        description: 'Gestionar permisos de equipo.',
        to: '/usuarios'
      }
    ] : [])
  ]

  const firstName = user.name.split(' ')[0]

  return (
    <div className="page-home">
      <header className="page-home__header">
        <h1 className="page-home__title">Hola {firstName}!</h1>
        <p className="page-home__subtitle">
          Bienvenido al panel de control de Zisha Rental. ¿Qué quieres hacer hoy?
        </p>
      </header>

      <section className="page-home__section">
        <h2 className="page-home__section-title">
          {isEmployee ? 'Accesos rápidos' : 'Gestión operativa'}
        </h2>
        <div className="page-home__grid page-home__grid--operative">
          {operativeLinks.map((link) => (
            <QuickAccessCard
              key={link.title}
              icon={link.icon}
              title={link.title}
              description={link.description}
              to={link.to}
            />
          ))}
        </div>
      </section>

      {catalogLinks.length > 0 && (
        <section className="page-home__section">
          <h2 className="page-home__section-title">
            {isEmployee ? 'Catálogo' : 'Catálogo y administración'}
          </h2>
          <div className="page-home__grid">
            {catalogLinks.map((link) => (
              <QuickAccessCard
                key={link.title}
                icon={link.icon}
                title={link.title}
                description={link.description}
                to={link.to}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

export default Home
