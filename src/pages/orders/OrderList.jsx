import { useNavigate } from 'react-router-dom'
import { ShoppingCart, Search, PackageSearch, Truck, Calendar, CalendarCheck, Plus } from 'lucide-react'
import { useListFilters } from '@/hooks/useListFilters'
import EmptyState from '@/components/ui/EmptyState/EmptyState'
import StatusBadge from '@/components/ui/StatusBadge/StatusBadge'
import { formatPrice, formatDate } from '@/utils/formatters'
import SectionHeader from '@/components/layout/SectionHeader/SectionHeader'
import FilterToolbar from '@/components/ui/FilterToolbar/FilterToolbar'
import Input from '@/components/ui/Input/Input'
import Datepicker from '@/components/ui/Datepicker/Datepicker'
import Select from '@/components/ui/Select/Select'
import Card from '@/components/ui/Card/Card'
import Table from '@/components/ui/Table/Table'
import Fab from '@/components/ui/Fab/Fab'
import useTableSort from '@/hooks/useTableSort'

// ---- Mock Data (aligned with GET_ORDERS_LIST) ----

const ORDER_STATUSES = [
  { value: 'borrador', label: 'Borrador' },
  { value: 'pre_reserva', label: 'Pre-reserva' },
  { value: 'evento_confirmado', label: 'Evento confirmado' },
]

const STATUS_LABELS = {
  borrador: 'Borrador',
  pre_reserva: 'Pre-reserva',
  evento_confirmado: 'Evento confirmado',
}

const STATUS_VARIANTS = {
  borrador: 'neutral',
  pre_reserva: 'pre-reserva',
  evento_confirmado: 'confirmado',
}

const INITIAL_ORDERS = [
  {
    id: 46,
    createdAt: '2026-02-15T10:30:00',
    startDate: '2026-02-28T00:00:00',
    endDate: '2026-02-28T00:00:00',
    priceModifierPercent: 0,
    calculateIva: true,
    status: 'evento_confirmado',
    totalPrice: 16900,
    notes: '',
    company: { tradeName: 'ZISHA RENTAL' },
    event: { name: 'Casa de Cristian Toffalo', description: '', deliveryMethod: 'Envío', city: 'Rosario', shippingCost: 1500 },
    user: { client: { company: { tradeName: 'ZISHA RENTAL' } } },
    orderLines: [
      { id: 1, totalOrderLinePrice: 16900, product: { name: 'Silla Tiffany' }, productBundleQuantity: null, quantity: 100, unitPrice: 169 },
    ],
    payments: [
      { id: 1, amount: 8000, createdAt: '2026-02-16T14:00:00', paymentMethod: 'Transferencia', notes: 'Seña', attachment: null },
    ],
  },
  {
    id: 47,
    createdAt: '2026-02-20T09:15:00',
    startDate: '2026-03-28T00:00:00',
    endDate: '2026-03-28T00:00:00',
    priceModifierPercent: 0,
    calculateIva: false,
    status: 'pre_reserva',
    totalPrice: 893340,
    notes: 'Confirmar menú una semana antes',
    company: { tradeName: 'JB AMBIENTACIONES' },
    event: { name: 'Salón Los Robles', description: 'Boda 200 personas', deliveryMethod: 'Envío', city: 'Rosario', shippingCost: 3500 },
    user: { client: { company: { tradeName: 'JB AMBIENTACIONES' } } },
    orderLines: [
      { id: 2, totalOrderLinePrice: 500000, product: { name: 'Mesa redonda' }, productBundleQuantity: null, quantity: 20, unitPrice: 25000 },
      { id: 3, totalOrderLinePrice: 393340, product: { name: 'Silla Tiffany' }, productBundleQuantity: null, quantity: 200, unitPrice: 1967 },
    ],
    payments: [],
  },
  {
    id: 48,
    createdAt: '2026-01-10T11:00:00',
    startDate: '2026-03-15T00:00:00',
    endDate: '2026-03-16T00:00:00',
    priceModifierPercent: 10,
    calculateIva: true,
    status: 'borrador',
    totalPrice: 245000,
    notes: '',
    company: { tradeName: 'Eventos del Sol' },
    event: { name: 'Club Náutico', description: 'Evento corporativo', deliveryMethod: 'Retiro', city: 'Buenos Aires', shippingCost: 0 },
    user: { client: { company: { tradeName: 'Eventos del Sol' } } },
    orderLines: [
      { id: 4, totalOrderLinePrice: 150000, product: { name: 'Carpa 10x10' }, productBundleQuantity: null, quantity: 1, unitPrice: 150000 },
      { id: 5, totalOrderLinePrice: 95000, product: { name: 'Iluminación LED' }, productBundleQuantity: null, quantity: 5, unitPrice: 19000 },
    ],
    payments: [
      { id: 2, amount: 100000, createdAt: '2026-01-15T10:00:00', paymentMethod: 'Transferencia', notes: 'Anticipo 40%', attachment: null },
    ],
  },
  {
    id: 49,
    createdAt: '2026-02-01T16:45:00',
    startDate: '2026-04-10T00:00:00',
    endDate: '2026-04-11T00:00:00',
    priceModifierPercent: 0,
    calculateIva: false,
    status: 'pre_reserva',
    totalPrice: 1250000,
    notes: 'Pendiente confirmación de fecha exacta',
    company: { tradeName: 'Bodas & Eventos' },
    event: { name: 'Estancia La Primavera', description: 'Casamiento', deliveryMethod: 'Envío', city: 'Pilar', shippingCost: 8000 },
    user: { client: { company: { tradeName: 'Bodas & Eventos' } } },
    orderLines: [
      { id: 6, totalOrderLinePrice: 750000, product: { name: 'Pack Premium Boda' }, productBundleQuantity: 1, quantity: 1, unitPrice: 750000 },
      { id: 7, totalOrderLinePrice: 500000, product: { name: 'Decoración floral' }, productBundleQuantity: null, quantity: 10, unitPrice: 50000 },
    ],
    payments: [
      { id: 3, amount: 500000, createdAt: '2026-02-05T09:00:00', paymentMethod: 'Cheque', notes: 'Seña 40%', attachment: null },
    ],
  },
  {
    id: 50,
    createdAt: '2025-12-20T08:30:00',
    startDate: '2026-01-20T00:00:00',
    endDate: '2026-01-20T00:00:00',
    priceModifierPercent: 5,
    calculateIva: true,
    status: 'evento_confirmado',
    totalPrice: 89500,
    notes: '',
    company: { tradeName: 'Catering Elegance' },
    event: { name: 'Hotel Sheraton', description: 'Almuerzo empresarial', deliveryMethod: 'Envío', city: 'Rosario', shippingCost: 2000 },
    user: { client: { company: { tradeName: 'Catering Elegance' } } },
    orderLines: [
      { id: 8, totalOrderLinePrice: 89500, product: { name: 'Vajilla completa' }, productBundleQuantity: null, quantity: 50, unitPrice: 1790 },
    ],
    payments: [
      { id: 4, amount: 45000, createdAt: '2025-12-22T10:00:00', paymentMethod: 'Transferencia', notes: 'Seña', attachment: null },
      { id: 5, amount: 44500, createdAt: '2026-01-18T16:00:00', paymentMethod: 'Efectivo', notes: 'Saldo', attachment: null },
    ],
  },
  {
    id: 51,
    createdAt: '2026-02-25T14:00:00',
    startDate: '2026-05-01T00:00:00',
    endDate: '2026-05-02T00:00:00',
    priceModifierPercent: 0,
    calculateIva: false,
    status: 'pre_reserva',
    totalPrice: 320000,
    notes: '',
    company: { tradeName: 'DS Producciones' },
    event: { name: 'Centro de Convenciones', description: 'Feria industrial', deliveryMethod: 'Retiro', city: 'La Plata', shippingCost: 0 },
    user: { client: { company: { tradeName: 'DS Producciones' } } },
    orderLines: [
      { id: 9, totalOrderLinePrice: 200000, product: { name: 'Stand modular' }, productBundleQuantity: null, quantity: 2, unitPrice: 100000 },
      { id: 10, totalOrderLinePrice: 120000, product: { name: 'Pantalla LED' }, productBundleQuantity: null, quantity: 4, unitPrice: 30000 },
    ],
    payments: [],
  },
]

// ---- Columns ----

const COLUMNS = [
  {
    key: 'id',
    header: 'Nº',
    width: '60px',
    align: 'center',
    render: (value) => <span className="page-orders__order-number">{value}</span>,
  },
  {
    key: 'company',
    header: 'Empresa',
    sortKey: 'company.tradeName',
    minWidth: '180px',
    render: (value) => <span className="page-orders__company">{value?.tradeName}</span>,
  },
  {
    key: 'event',
    header: 'Lugar',
    minWidth: '180px',
    render: (value) => <span className="page-orders__location">{value?.name || value?.city || '—'}</span>,
  },
  {
    key: 'deliveryMethod',
    header: 'Tipo de envío',
    width: '120px',
    render: (_, row) => (
      <span className="page-orders__shipping">
        <Truck size={16} />
        {row.event?.deliveryMethod || '—'}
      </span>
    ),
  },
  {
    key: 'startDate',
    header: 'Fecha inicio',
    width: '135px',
    render: (value) => (
      <span className="page-orders__date">
        <Calendar size={16} />
        {formatDate(value)}
      </span>
    ),
  },
  {
    key: 'endDate',
    header: 'Fecha fin',
    width: '135px',
    render: (value) => (
      <span className="page-orders__date">
        <CalendarCheck size={16} />
        {formatDate(value)}
      </span>
    ),
  },
  {
    key: 'totalPrice',
    header: 'Precio',
    width: '180px',
    align: 'right',
    render: (value) => (
      <span className="page-orders__price">
        {formatPrice(value)}
      </span>
    ),
  },
  {
    key: 'status',
    header: 'Estado',
    width: '160px',
    align: 'center',
    render: (value) => (
      <StatusBadge variant={STATUS_VARIANTS[value]}>
        {STATUS_LABELS[value]}
      </StatusBadge>
    ),
  },
]

function OrderList() {
  const navigate = useNavigate()
  const { filters, setFilter, clearFilters, hasFilters } = useListFilters({ searchTerm: '', startDate: '', endDate: '', selectedStatus: '' })
  const { searchTerm, startDate, endDate, selectedStatus } = filters

  const filteredOrders = INITIAL_ORDERS.filter((order) => {
    const searchLower = searchTerm.toLowerCase()
    const matchesSearch =
      order.id.toString().includes(searchTerm) ||
      order.company.tradeName.toLowerCase().includes(searchLower) ||
      (order.event?.name || '').toLowerCase().includes(searchLower) ||
      (order.event?.city || '').toLowerCase().includes(searchLower)
    const matchesStatus = !selectedStatus || order.status === selectedStatus
    const orderStart = order.startDate?.slice(0, 10)
    const matchesStartDate = !startDate || orderStart >= startDate
    const matchesEndDate = !endDate || orderStart <= endDate
    return matchesSearch && matchesStatus && matchesStartDate && matchesEndDate
  })

  const { sortedItems, sortConfig, toggleSort } = useTableSort(filteredOrders)


  const handleRowClick = (row) => {
    navigate(`/pedidos/${row.id}`)
  }

  return (
    <div className="page-orders">
      <SectionHeader
        icon={ShoppingCart}
        title="Pedidos"
        subtitle="Gestionar y dar seguimiento a los pedidos realizados."
      />

      <FilterToolbar onClear={clearFilters} showClear={hasFilters}>
        <FilterToolbar.Field className="filter-toolbar__field--grow">
          <Input
            placeholder="Buscar pedido..."
            value={searchTerm}
            onChange={(e) => setFilter('searchTerm', e.target.value)}
            leftIcon={Search}
            clearable
            onClear={() => setFilter('searchTerm', '')}
          />
        </FilterToolbar.Field>
        <FilterToolbar.Group>
          <FilterToolbar.Field className="filter-toolbar__field--date">
            <Datepicker
              label="Desde"
              value={startDate}
              onChange={(e) => setFilter('startDate', e.target.value)}
              max={endDate || undefined}
              name="startDate"
            />
          </FilterToolbar.Field>
          <FilterToolbar.Field className="filter-toolbar__field--date">
            <Datepicker
              label="Hasta"
              value={endDate}
              onChange={(e) => setFilter('endDate', e.target.value)}
              min={startDate || undefined}
              name="endDate"
            />
          </FilterToolbar.Field>
        </FilterToolbar.Group>
        <FilterToolbar.Field className="filter-toolbar__field--select">
          <Select
            placeholder="Todos los estados"
            value={selectedStatus}
            onChange={(e) => setFilter('selectedStatus', e.target.value)}
            options={ORDER_STATUSES}
          />
        </FilterToolbar.Field>
      </FilterToolbar>

      <Card padding={false} className="page-orders__list">
        {filteredOrders.length === 0 ? (
          <EmptyState
            icon={PackageSearch}
            title="No se encontraron pedidos"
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
            tableClassName="page-orders__table"
          />
        )}
      </Card>

      <Fab icon={Plus} color="primary" onClick={() => navigate('/pedidos/nuevo')}>
        Crear pedido
      </Fab>
    </div>
  )
}

export default OrderList
