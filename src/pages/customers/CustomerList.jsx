import { useNavigate } from 'react-router-dom'
import { Users, Search, UserSearch, Plus } from 'lucide-react'
import { useListFilters } from '@/hooks/useListFilters'
import EmptyState from '@/components/ui/EmptyState/EmptyState'
import StatusBadge from '@/components/ui/StatusBadge/StatusBadge'
import SectionHeader from '@/components/layout/SectionHeader/SectionHeader'
import FilterToolbar from '@/components/ui/FilterToolbar/FilterToolbar'
import Input from '@/components/ui/Input/Input'
import Select from '@/components/ui/Select/Select'
import Button from '@/components/ui/Button/Button'
import Card from '@/components/ui/Card/Card'
import Fab from '@/components/ui/Fab/Fab'
import Table from '@/components/ui/Table/Table'
import useTableSort from '@/hooks/useTableSort'

const INITIAL_CUSTOMERS = [
  {
    id: 1, tradeName: 'Eventos del Sol', legalName: 'García María Sol S.R.L.',
    phones: '11-4567-8901', city: 'Buenos Aires', cuilCuit: '20-12345678-9',
    instagram: '@eventosdelsol',
    companyCategory: { id: 1, name: 'Premium' },
  },
  {
    id: 2, tradeName: 'Fiestas JP', legalName: 'Pérez Juan Pablo S.A.',
    phones: '351-234-5678', city: 'Córdoba', cuilCuit: '27-23456789-0',
    instagram: '@fiestasjp',
    companyCategory: { id: 2, name: 'Regular' },
  },
  {
    id: 3, tradeName: 'Catering Elegance', legalName: 'López Carolina E.I.R.L.',
    phones: '341-345-6789', city: 'Rosario', cuilCuit: '20-34567890-1',
    instagram: '@cateringelegance',
    companyCategory: { id: 1, name: 'Premium' },
  },
  {
    id: 4, tradeName: 'Roberto Martínez', legalName: 'Martínez Roberto',
    phones: '261-456-7890', city: 'Mendoza', cuilCuit: '23-45678901-2',
    instagram: '',
    companyCategory: { id: 3, name: 'Nuevo' },
  },
  {
    id: 5, tradeName: 'Bodas & Eventos', legalName: 'Fernández Ana S.A.S.',
    phones: '11-5678-9012', city: 'Buenos Aires', cuilCuit: '27-56789012-3',
    instagram: '@bodasyeventos',
    companyCategory: { id: 1, name: 'Premium' },
  },
  {
    id: 6, tradeName: 'DS Producciones', legalName: 'Sánchez Diego S.R.L.',
    phones: '221-678-9012', city: 'La Plata', cuilCuit: '20-67890123-4',
    instagram: '@dsproducciones',
    companyCategory: { id: 2, name: 'Regular' },
  },
  {
    id: 7, tradeName: 'Laura Torres', legalName: 'Torres Laura Beatriz',
    phones: '223-789-0123', city: 'Mar del Plata', cuilCuit: '27-78901234-5',
    instagram: '',
    companyCategory: { id: 3, name: 'Nuevo' },
  },
  {
    id: 8, tradeName: 'Eventos MR', legalName: 'Rodríguez Miguel S.A.',
    phones: '381-890-1234', city: 'Tucumán', cuilCuit: '20-89012345-6',
    instagram: '@eventosmr',
    companyCategory: { id: 2, name: 'Regular' },
  },
  {
    id: 9, tradeName: 'Wedding Planner PG', legalName: 'Gómez Patricia S.A.S.',
    phones: '11-9012-3456', city: 'Buenos Aires', cuilCuit: '27-90123456-7',
    instagram: '@weddingplannerpg',
    companyCategory: { id: 1, name: 'Premium' },
  },
  {
    id: 10, tradeName: 'Fernando Castro', legalName: 'Castro Fernando Javier',
    phones: '387-012-3456', city: 'Salta', cuilCuit: '20-01234567-8',
    instagram: '',
    companyCategory: { id: 3, name: 'Nuevo' },
  },
]

const CATEGORIES = [
  { value: 1, label: 'Premium' },
  { value: 2, label: 'Regular' },
  { value: 3, label: 'Nuevo' },
]

const CATEGORY_VARIANTS = {
  premium: 'premium',
  regular: 'regular',
  nuevo: 'nuevo',
}

const COLUMNS = [
  {
    key: 'tradeName',
    header: 'Cliente',
    sortKey: 'tradeName',
    minWidth: '280px',
    render: (value, row) => (
      <div className="page-customers__customer-info">
        <div className="page-customers__customer-avatar">
          {value?.charAt(0).toUpperCase()}
        </div>
        <div className="page-customers__customer-details">
          <span className="page-customers__customer-name">{value}</span>
          {row.instagram && (
            <span className="page-customers__customer-instagram">{row.instagram}</span>
          )}
        </div>
      </div>
    ),
  },
  {
    key: 'city',
    header: 'Localidad',
    sortKey: 'city',
    width: '180px',
  },
  {
    key: 'cuilCuit',
    header: 'CUIT/CUIL',
    sortKey: 'cuilCuit',
    width: '160px',
    align: 'center',
    render: (value) => <span className="page-customers__cuit">{value}</span>,
  },
  {
    key: 'companyCategory',
    header: 'Categoría',
    sortKey: 'companyCategory.name',
    width: '140px',
    align: 'center',
    render: (value) => (
      <StatusBadge variant={CATEGORY_VARIANTS[value?.name?.toLowerCase()] || 'neutral'}>
        {value?.name}
      </StatusBadge>
    ),
  },
]

function CustomerList() {
  const navigate = useNavigate()
  const { filters, setFilter, clearFilters, hasFilters } = useListFilters({ searchTerm: '', selectedCategory: '' })
  const { searchTerm, selectedCategory } = filters

  const filteredCustomers = INITIAL_CUSTOMERS.filter((customer) => {
    const searchLower = searchTerm.toLowerCase()
    const matchesSearch =
      customer.tradeName.toLowerCase().includes(searchLower) ||
      customer.legalName.toLowerCase().includes(searchLower) ||
      customer.city.toLowerCase().includes(searchLower) ||
      customer.cuilCuit.includes(searchTerm)
    const matchesCategory = !selectedCategory || customer.companyCategory.id === Number(selectedCategory)
    return matchesSearch && matchesCategory
  })

  const { sortedItems, sortConfig, toggleSort } = useTableSort(filteredCustomers)


  const handleRowClick = (row) => {
    navigate(`/clientes/${row.id}`)
  }

  return (
    <div className="page-customers">
      <SectionHeader
        icon={Users}
        title="Clientes"
        subtitle="Gestionar información y categorías de clientes."
      />

      <FilterToolbar onClear={clearFilters} showClear={hasFilters}>
        <FilterToolbar.Field className="filter-toolbar__field--grow">
          <Input
            placeholder="Buscar cliente..."
            value={searchTerm}
            onChange={(e) => setFilter('searchTerm', e.target.value)}
            leftIcon={Search}
            clearable
            onClear={() => setFilter('searchTerm', '')}
          />
        </FilterToolbar.Field>
        <FilterToolbar.Field className="filter-toolbar__field--select">
          <Select
            placeholder="Todas las categorías"
            value={selectedCategory}
            onChange={(e) => setFilter('selectedCategory', e.target.value)}
            options={CATEGORIES}
          />
        </FilterToolbar.Field>
      </FilterToolbar>

      <Card padding={false} className="page-customers__list">
        {filteredCustomers.length === 0 ? (
          <EmptyState
            icon={UserSearch}
            title="No se encontraron clientes"
            description="Intenta con otros términos de búsqueda"
            onAction={clearFilters}
          />
        ) : (
          <Table
            columns={COLUMNS}
            data={sortedItems}
            sortConfig={sortConfig}
            onSort={toggleSort}
            onRowClick={handleRowClick}
          />
        )}
      </Card>

      <Fab icon={Plus} color="primary" onClick={() => navigate('/clientes/crear')}>
        Agregar cliente
      </Fab>
    </div>
  )
}

export default CustomerList
