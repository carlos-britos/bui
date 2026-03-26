import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useListFilters } from '@/hooks/useListFilters'
import {
  CreditCard,
  Search,
  Eye,
  FileText,
  Plus,
  WalletCards,
  MapPin,
  Calendar,
  Check,
  Upload,
} from 'lucide-react'
import EmptyState from '@/components/ui/EmptyState/EmptyState'
import StatusBadge from '@/components/ui/StatusBadge/StatusBadge'
import Modal from '@/components/ui/Modal/Modal'
import { formatPrice, formatDate } from '@/utils/formatters'
import SectionHeader from '@/components/layout/SectionHeader/SectionHeader'
import FilterToolbar from '@/components/ui/FilterToolbar/FilterToolbar'
import Input from '@/components/ui/Input/Input'
import Select from '@/components/ui/Select/Select'
import Card from '@/components/ui/Card/Card'
import DataRow from '@/components/ui/DataRow/DataRow'
import Button from '@/components/ui/Button/Button'
import AdminOnly from '@/components/auth/AdminOnly'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/hooks/useToast'

// ---- Helpers ----

function getTotalPaid(order) {
  return order.payments.reduce((sum, p) => sum + p.amount, 0)
}

function getBalance(order) {
  return order.totalPrice - getTotalPaid(order)
}

function getPaymentStatus(order) {
  const totalPaid = getTotalPaid(order)
  if (totalPaid <= 0) return 'deuda_pendiente'
  if (totalPaid >= order.totalPrice) return 'pagado'
  return 'pago_parcial'
}

// ---- Payment status config ----

const PAYMENT_STATUSES = [
  { value: 'deuda_pendiente', label: 'Deuda pendiente' },
  { value: 'pago_parcial', label: 'Pago parcial' },
  { value: 'pagado', label: 'Pagado' },
]

const PAYMENT_STATUS_LABELS = {
  deuda_pendiente: 'Deuda pendiente',
  pago_parcial: 'Pago parcial',
  pagado: 'Pagado',
}

const PAYMENT_STATUS_VARIANTS = {
  deuda_pendiente: 'pendiente',
  pago_parcial: 'parcial',
  pagado: 'pagado',
}

// ---- Order status config (for order badge) ----

const ORDER_STATUS_LABELS = {
  evento_confirmado: 'Evento confirmado',
  pre_reserva: 'Pre-reserva',
  en_proceso: 'En proceso',
  entregado: 'Entregado',
  cancelado: 'Cancelado',
}

const ORDER_STATUS_VARIANTS = {
  evento_confirmado: 'confirmado',
  pre_reserva: 'pre-reserva',
  en_proceso: 'en-proceso',
  entregado: 'entregado',
  cancelado: 'cancelado',
}

// ---- Payment methods (aligned with GET_PAYMENT_METHODS) ----

const PAYMENT_METHODS = [
  { id: 1, name: 'Transferencia', description: 'Transferencia bancaria', enabled: true },
  { id: 2, name: 'Efectivo', description: 'Pago en efectivo', enabled: true },
  { id: 3, name: 'Cheque', description: 'Cheque bancario', enabled: true },
  { id: 4, name: 'Tarjeta', description: 'Tarjeta de crédito/débito', enabled: true },
]

const PAYMENT_METHOD_OPTIONS = PAYMENT_METHODS
  .filter((m) => m.enabled)
  .map((m) => ({ value: m.name, label: m.description }))

// ---- Mock Data (aligned with GET_ORDERS_FOR_PAYMENTS) ----

const INITIAL_ORDERS_FOR_PAYMENTS = [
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
      { id: 1, totalOrderLinePrice: 16900, product: { name: 'Silla Tiffany' }, quantity: 100, unitPrice: 169 },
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
      { id: 2, totalOrderLinePrice: 500000, product: { name: 'Mesa redonda' }, quantity: 20, unitPrice: 25000 },
      { id: 3, totalOrderLinePrice: 393340, product: { name: 'Silla Tiffany' }, quantity: 200, unitPrice: 1967 },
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
    status: 'en_proceso',
    totalPrice: 245000,
    notes: '',
    company: { tradeName: 'Eventos del Sol' },
    event: { name: 'Club Náutico', description: 'Evento corporativo', deliveryMethod: 'Retiro', city: 'Buenos Aires', shippingCost: 0 },
    user: { client: { company: { tradeName: 'Eventos del Sol' } } },
    orderLines: [
      { id: 4, totalOrderLinePrice: 150000, product: { name: 'Carpa 10x10' }, quantity: 1, unitPrice: 150000 },
      { id: 5, totalOrderLinePrice: 95000, product: { name: 'Iluminación LED' }, quantity: 5, unitPrice: 19000 },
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
      { id: 6, totalOrderLinePrice: 750000, product: { name: 'Pack Premium Boda' }, quantity: 1, unitPrice: 750000 },
      { id: 7, totalOrderLinePrice: 500000, product: { name: 'Decoración floral' }, quantity: 10, unitPrice: 50000 },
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
    status: 'entregado',
    totalPrice: 89500,
    notes: '',
    company: { tradeName: 'Catering Elegance' },
    event: { name: 'Hotel Sheraton', description: 'Almuerzo empresarial', deliveryMethod: 'Envío', city: 'Rosario', shippingCost: 2000 },
    user: { client: { company: { tradeName: 'Catering Elegance' } } },
    orderLines: [
      { id: 8, totalOrderLinePrice: 89500, product: { name: 'Vajilla completa' }, quantity: 50, unitPrice: 1790 },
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
    status: 'cancelado',
    totalPrice: 320000,
    notes: 'Cancelado por el cliente',
    company: { tradeName: 'DS Producciones' },
    event: { name: 'Centro de Convenciones', description: 'Feria industrial', deliveryMethod: 'Retiro', city: 'La Plata', shippingCost: 0 },
    user: { client: { company: { tradeName: 'DS Producciones' } } },
    orderLines: [
      { id: 9, totalOrderLinePrice: 200000, product: { name: 'Stand modular' }, quantity: 2, unitPrice: 100000 },
      { id: 10, totalOrderLinePrice: 120000, product: { name: 'Pantalla LED' }, quantity: 4, unitPrice: 30000 },
    ],
    payments: [],
  },
]

// ---- Register Payment Modal ----

function RegisterPaymentModal({ isOpen, onClose, order, onRegister }) {
  const [form, setForm] = useState({
    amount: '',
    paymentMethod: '',
    notes: '',
  })

  const [prevOrder, setPrevOrder] = useState(null)
  if (order !== prevOrder) {
    setPrevOrder(order)
    if (order) {
      setForm({ amount: '', paymentMethod: '', notes: '' })
    }
  }

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const handleSubmit = () => {
    if (!form.amount || Number(form.amount) <= 0) return
    onRegister(order.id, {
      id: Date.now(),
      amount: Number(form.amount),
      createdAt: new Date().toISOString(),
      paymentMethod: form.paymentMethod || 'Transferencia',
      notes: form.notes,
      attachment: null,
    })
    onClose()
  }

  if (!order) return null

  const totalPaid = getTotalPaid(order)
  const balance = getBalance(order)

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="md">
      <Modal.Header>
        <Modal.Title>Registrar pago</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <DataRow.Group className="register-payment-modal__summary">
          <DataRow label="Pedido" value={`#${order.id} — ${order.company.tradeName}`} />
          <DataRow label="Total" value={formatPrice(order.totalPrice)} />
          <DataRow label="Pagado" value={formatPrice(totalPaid)} />
          <DataRow label="Saldo restante" value={formatPrice(balance)} variant="highlight" />
        </DataRow.Group>
        <div className="register-payment-modal__form">
          <Input
            label="Monto"
            type="number"
            value={form.amount}
            onChange={(e) => handleChange('amount', e.target.value)}
            placeholder="Monto a registrar"
          />
          <Select
            label="Medio de pago"
            placeholder="Seleccionar medio de pago"
            value={form.paymentMethod}
            onChange={(e) => handleChange('paymentMethod', e.target.value)}
            options={PAYMENT_METHOD_OPTIONS}
          />
          <Input
            label="Notas"
            value={form.notes}
            onChange={(e) => handleChange('notes', e.target.value)}
            placeholder="Notas adicionales (opcional)"
          />
          <div className="register-payment-modal__attachment">
            <span className="register-payment-modal__attachment-label">Comprobante</span>
            <Button variant="outlined" color="secondary" size="sm" icon={Upload}>
              Adjuntar archivo
            </Button>
          </div>
        </div>
      </Modal.Body>
      <Modal.Footer align="between">
        <Button variant="text" color="secondary" size="md" onClick={onClose}>
          Cancelar
        </Button>
        <Button
          variant="filled"
          color="primary"
          size="md"
          icon={Check}
          onClick={handleSubmit}
          disabled={!form.amount || Number(form.amount) <= 0}
        >
          Registrar pago
        </Button>
      </Modal.Footer>
    </Modal>
  )
}

// ---- Payment Card ----

function getProductSubtotal(order) {
  return order.orderLines.reduce((sum, line) => sum + line.totalOrderLinePrice, 0)
}

function getShippingCost(order) {
  return order.event?.shippingCost || 0
}

function getIvaAmount(order) {
  if (!order.calculateIva) return 0
  const subtotal = getProductSubtotal(order)
  const shipping = getShippingCost(order)
  return Math.round((subtotal + shipping) * 0.21)
}

function PaymentCard({ order, onRegisterPayment }) {
  const navigate = useNavigate()
  const { isAdmin } = useAuth()
  const totalPaid = getTotalPaid(order)
  const balance = getBalance(order)
  const paymentStatus = getPaymentStatus(order)
  const productSubtotal = getProductSubtotal(order)
  const shippingCost = getShippingCost(order)
  const ivaAmount = getIvaAmount(order)

  return (
    <Card padding={false} className="page-payments__card">
      <Card.Header className="page-payments__card-header">
        <div className="page-payments__header-left">
          <span className="page-payments__order-id">#{order.id}</span>
          <span className="page-payments__company">{order.company.tradeName}</span>
        </div>
        <div className="page-payments__badges">
          <StatusBadge variant={ORDER_STATUS_VARIANTS[order.status]}>
            {ORDER_STATUS_LABELS[order.status]}
          </StatusBadge>
          <StatusBadge variant={PAYMENT_STATUS_VARIANTS[paymentStatus]}>
            {PAYMENT_STATUS_LABELS[paymentStatus]}
          </StatusBadge>
        </div>
      </Card.Header>

      <Card.Body className="page-payments__card-body">
        <div className="page-payments__body-left">
          <span className="page-payments__event-location">
            <MapPin size={14} />
            {order.event.name} — {order.event.city}
          </span>
          <span className="page-payments__dates">
            <Calendar size={14} />
            {formatDate(order.startDate)} a {formatDate(order.endDate)}
          </span>
          {order.notes && (
            <span className="page-payments__notes">{order.notes}</span>
          )}

          <div className="page-payments__payment-list">
            {order.payments.length === 0 ? (
              <span className="page-payments__no-payments">Sin pagos registrados</span>
            ) : (
              order.payments.map((payment) => (
                <div key={payment.id} className="page-payments__payment-item">
                  <span className="page-payments__payment-amount">{formatPrice(payment.amount)}</span>
                  <span className="page-payments__payment-method">{payment.paymentMethod}</span>
                  <span className="page-payments__payment-date">{formatDate(payment.createdAt)}</span>
                  {payment.notes && (
                    <span className="page-payments__payment-notes">{payment.notes}</span>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        <DataRow.Group className="page-payments__amounts">
          <DataRow label="Subtotal productos" value={formatPrice(productSubtotal)} />
          {shippingCost > 0 && (
            <DataRow label="Traslado" value={formatPrice(shippingCost)} />
          )}
          {order.calculateIva && (
            <DataRow label="IVA (21%)" value={formatPrice(ivaAmount)} />
          )}
          <DataRow label="Total" value={formatPrice(order.totalPrice)} variant="total" />
          <DataRow.Divider />
          <DataRow label="Pagado" value={formatPrice(totalPaid)} variant="paid" />
          <DataRow label="Saldo" value={formatPrice(balance)} variant="highlight" />
        </DataRow.Group>
      </Card.Body>

      <Card.Footer>
        <Button
          variant="text"
          color="primary"
          size="sm"
          icon={Eye}
          onClick={() => navigate(`/pedidos/${order.id}`)}
        >
          Ver
        </Button>
        <Button variant="text" color="primary" size="sm" icon={FileText}>Exportar</Button>
        {isAdmin && (
          <Button
            variant="filled"
            color="secondary"
            size="sm"
            icon={Plus}
            onClick={() => onRegisterPayment(order)}
          >
            Registrar pago
          </Button>
        )}
      </Card.Footer>
    </Card>
  )
}

// ---- Payment List ----

function PaymentList() {
  const toast = useToast()
  const { filters, setFilter, clearFilters, hasFilters } = useListFilters({ searchTerm: '', selectedStatus: '' })
  const { searchTerm, selectedStatus } = filters
  const [orders, setOrders] = useState(INITIAL_ORDERS_FOR_PAYMENTS)
  const [paymentModalOrder, setPaymentModalOrder] = useState(null)

  const filteredOrders = orders.filter((order) => {
    const searchLower = searchTerm.toLowerCase()
    const matchesSearch =
      !searchTerm ||
      order.id.toString().includes(searchTerm) ||
      order.company.tradeName.toLowerCase().includes(searchLower) ||
      order.event.name.toLowerCase().includes(searchLower) ||
      order.event.city.toLowerCase().includes(searchLower)
    const matchesStatus = !selectedStatus || getPaymentStatus(order) === selectedStatus
    return matchesSearch && matchesStatus
  })


  const handleRegisterPayment = (orderId, newPayment) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? { ...o, payments: [...o.payments, newPayment] }
          : o,
      ),
    )
    toast.success('Pago registrado correctamente')
  }

  return (
    <div className="page-payments">
      <SectionHeader
        icon={CreditCard}
        title="Cobros"
        subtitle="Seguimiento de pagos y saldos de los pedidos."
      />

      <FilterToolbar onClear={clearFilters} showClear={hasFilters}>
        <FilterToolbar.Field className="filter-toolbar__field--grow">
          <Input
            placeholder="Buscar por empresa, evento, ciudad o nº pedido..."
            value={searchTerm}
            onChange={(e) => setFilter('searchTerm', e.target.value)}
            leftIcon={Search}
            clearable
            onClear={() => setFilter('searchTerm', '')}
          />
        </FilterToolbar.Field>
        <FilterToolbar.Field className="filter-toolbar__field--select">
          <Select
            placeholder="Todos los estados de pago"
            value={selectedStatus}
            onChange={(e) => setFilter('selectedStatus', e.target.value)}
            options={PAYMENT_STATUSES}
          />
        </FilterToolbar.Field>
      </FilterToolbar>

      {filteredOrders.length === 0 ? (
        <EmptyState
          icon={WalletCards}
          title="No se encontraron cobros"
          description="Intenta con otros filtros de búsqueda"
          onAction={clearFilters}
        />
      ) : (
        <div className="page-payments__list">
          {filteredOrders.map((order) => (
            <PaymentCard
              key={order.id}
              order={order}
              onRegisterPayment={setPaymentModalOrder}
            />
          ))}
        </div>
      )}

      <RegisterPaymentModal
        isOpen={!!paymentModalOrder}
        onClose={() => setPaymentModalOrder(null)}
        order={paymentModalOrder}
        onRegister={handleRegisterPayment}
      />
    </div>
  )
}

export default PaymentList
