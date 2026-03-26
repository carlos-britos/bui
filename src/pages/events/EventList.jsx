import { useState, useRef, useEffect } from 'react'
import { useClickOutside } from '../../hooks/useClickOutside'
import { useListFilters } from '../../hooks/useListFilters'
import {
  CalendarDays,
  CalendarRange,
  CalendarSearch,
  MessageSquareOff,
  User,
  Check,
  ChevronDown,
  GripVertical,
  Plus,
  MapPin,
  Truck,
  History,
} from 'lucide-react'
import { DndContext, DragOverlay, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, rectSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import EmptyState from '@/components/ui/EmptyState/EmptyState'
import StatusBadge from '@/components/ui/StatusBadge/StatusBadge'
import TristateIcon from '@/components/ui/TristateIcon/TristateIcon'
import { formatDate, formatNumber } from '@/utils/formatters'
import SectionHeader from '@/components/layout/SectionHeader/SectionHeader'
import FilterToolbar from '@/components/ui/FilterToolbar/FilterToolbar'
import Input from '@/components/ui/Input/Input'
import Select from '@/components/ui/Select/Select'
import Datepicker from '@/components/ui/Datepicker/Datepicker'
import Timepicker from '@/components/ui/Timepicker/Timepicker'
import Card from '@/components/ui/Card/Card'
import Modal from '@/components/ui/Modal/Modal'
import Table from '@/components/ui/Table/Table'
import Button from '@/components/ui/Button/Button'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/hooks/useToast'

// ---- Status Maps (aligned with order statuses) ----

const EVENT_STATUSES = {
  evento_confirmado: 'Evento confirmado',
  pre_reserva: 'Pre-reserva',
  en_proceso: 'En proceso',
  pedido_listo: 'Pedido listo',
  entregado: 'Entregado',
  finalizado: 'Finalizado',
  cancelado: 'Cancelado',
}

const STATUS_VARIANTS = {
  evento_confirmado: 'confirmado',
  pre_reserva: 'pre-reserva',
  en_proceso: 'en-proceso',
  pedido_listo: 'pedido-listo',
  entregado: 'entregado',
  finalizado: 'finalizado',
  cancelado: 'cancelado',
}

const CARD_STATUS_STYLES = {
  evento_confirmado: 'page-events__card--confirmado',
  pre_reserva: 'page-events__card--pre-reserva',
  en_proceso: 'page-events__card--en-proceso',
  pedido_listo: 'page-events__card--pedido-listo',
  entregado: 'page-events__card--entregado',
  finalizado: 'page-events__card--finalizado',
  cancelado: 'page-events__card--cancelado',
}

// ---- Tristate state labels ----

const TRISTATE_LABELS = ['No', 'Parcial', 'OK']

// ---- History helpers ----

function createHistoryEntry(user, type, description, extras = {}) {
  return {
    id: Date.now() + Math.random(),
    timestamp: new Date().toISOString(),
    user: { name: user.name, role: user.role || 'ADMIN' },
    type,
    description,
    ...extras,
  }
}

function formatTime(timestamp) {
  return new Date(timestamp).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })
}

function groupByDate(entries) {
  const today = new Date().toDateString()
  const yesterday = new Date(Date.now() - 86400000).toDateString()
  const groups = {}
  const order = []

  entries.forEach((entry) => {
    const date = new Date(entry.timestamp).toDateString()
    const label = date === today ? 'Hoy' : date === yesterday ? 'Ayer' : formatDate(entry.timestamp)
    if (!groups[label]) {
      groups[label] = []
      order.push(label)
    }
    groups[label].push(entry)
  })

  return order.map((label) => ({ label, entries: groups[label] }))
}

// ---- Mock Data (aligned with GET_EVENTS_LIST) ----

const INITIAL_EVENTS = [
  {
    id: 1,
    name: 'Roma',
    description: '',
    enabled: true,
    deliveryMethod: 'Envío',
    city: 'Rosario',
    deliveryDate: '2026-01-29',
    deliveryTime: '08:00',
    returnDate: '2026-01-31',
    returnTime: '18:00',
    team: 'equipo-a',
    vehicles: ['camioneta-ford', 'camion-mercedes'],
    order: {
      id: 46,
      startDate: '2026-01-30T00:00:00',
      endDate: '2026-01-31T00:00:00',
      status: 'entregado',
      notes: '',
      company: { tradeName: 'ZISHA RENTAL' },
      orderLines: [
        { quantity: 7, productName: 'Silla Royal Cristal', productCharacteristicName: 'Almohadon Negro', chk: 2, i: 2, v: 2 },
        { quantity: 50, productName: 'Cielo de estrellas', productCharacteristicName: null, chk: 2, i: 2, v: 1 },
        { quantity: 10, productName: 'Mesa rectangular madera', productCharacteristicName: null, chk: 2, i: 2, v: 2 },
        { quantity: 5, productName: 'Mesa redonda vidrio', productCharacteristicName: null, chk: 2, i: 2, v: 2 },
        { quantity: 20, productName: 'Mantel blanco', productCharacteristicName: null, chk: 2, i: 2, v: 2 },
        { quantity: 20, productName: 'Servilleta blanca', productCharacteristicName: null, chk: 2, i: 2, v: 2 },
        { quantity: 15, productName: 'Centro de mesa floral', productCharacteristicName: null, chk: 2, i: 2, v: 2 },
        { quantity: 4, productName: 'Farol decorativo', productCharacteristicName: 'Dorado', chk: 2, i: 2, v: 2 },
        { quantity: 2, productName: 'Barra de tragos', productCharacteristicName: null, chk: 2, i: 2, v: 2 },
        { quantity: 8, productName: 'Banqueta alta', productCharacteristicName: 'Negro', chk: 2, i: 2, v: 2 },
        { quantity: 1, productName: 'Pista de baile', productCharacteristicName: null, chk: 2, i: 2, v: 2 },
        { quantity: 3, productName: 'Parlante Bose', productCharacteristicName: null, chk: 2, i: 1, v: 1 },
        { quantity: 6, productName: 'Luz LED RGB', productCharacteristicName: null, chk: 2, i: 2, v: 2 },
        { quantity: 2, productName: 'Generador eléctrico', productCharacteristicName: null, chk: 2, i: 2, v: 2 },
        { quantity: 1, productName: 'Carpa 6x6', productCharacteristicName: 'Blanca', chk: 2, i: 2, v: 2 },
      ],
      user: { email: 'ana@zisha.com', client: { contactNumber: '3415551234', name: 'Ana' } },
      shipments: [],
    },
    history: [
      { id: 1, timestamp: '2026-01-20T09:00:00', user: { name: 'Carlos', role: 'ADMIN' }, type: 'created', description: 'Evento creado' },
      { id: 2, timestamp: '2026-01-22T14:30:00', user: { name: 'Carlos', role: 'ADMIN' }, type: 'status_change', field: 'order.status', oldValue: 'pre_reserva', newValue: 'evento_confirmado', description: 'Estado cambió de "Pre-reserva" a "Evento confirmado"' },
      { id: 3, timestamp: '2026-01-25T10:15:00', user: { name: 'Carlos', role: 'ADMIN' }, type: 'team_change', field: 'team', oldValue: '', newValue: 'equipo-a', description: 'Equipo asignado: Equipo A' },
      { id: 4, timestamp: '2026-01-28T08:00:00', user: { name: 'Carlos', role: 'ADMIN' }, type: 'status_change', field: 'order.status', oldValue: 'evento_confirmado', newValue: 'en_proceso', description: 'Estado cambió de "Evento confirmado" a "En proceso"' },
      { id: 5, timestamp: '2026-01-30T07:45:00', user: { name: 'Carlos', role: 'ADMIN' }, type: 'status_change', field: 'order.status', oldValue: 'en_proceso', newValue: 'entregado', description: 'Estado cambió de "En proceso" a "Entregado"' },
    ],
  },
  {
    id: 2,
    name: 'Sociedad Rural',
    description: 'Boda 200 personas',
    enabled: true,
    deliveryMethod: 'Envío',
    city: 'Venado Tuerto',
    deliveryDate: '2026-01-30',
    deliveryTime: '07:00',
    returnDate: '',
    returnTime: '',
    team: 'equipo-b',
    vehicles: ['camion-mercedes'],
    order: {
      id: 47,
      startDate: '2026-01-30T00:00:00',
      endDate: '2026-01-31T00:00:00',
      status: 'evento_confirmado',
      notes: 'Confirmar cantidad de mesas el lunes. Cliente pide manteles blancos.',
      company: { tradeName: 'MAURICIO LUCIC' },
      orderLines: [
        { quantity: 10, productName: 'Silla tiffany blanca', productCharacteristicName: 'Almohadon Blanco', chk: 0, i: 0, v: 0 },
        { quantity: 1, productName: 'Trono individual Luis XV Blanco', productCharacteristicName: null, chk: 0, i: 0, v: 0 },
        { quantity: 1, productName: 'Mesa de acero blanca', productCharacteristicName: null, chk: 0, i: 0, v: 0 },
      ],
      user: { email: 'mauricio@lucic.com', client: { contactNumber: '3415559876', name: 'Mauricio' } },
      shipments: [],
    },
    history: [
      { id: 10, timestamp: '2026-01-18T11:00:00', user: { name: 'Carlos', role: 'ADMIN' }, type: 'created', description: 'Evento creado' },
      { id: 11, timestamp: '2026-01-19T16:20:00', user: { name: 'Carlos', role: 'ADMIN' }, type: 'notes_edit', field: 'order.notes', description: 'Notas actualizadas' },
      { id: 12, timestamp: '2026-01-20T09:30:00', user: { name: 'Carlos', role: 'ADMIN' }, type: 'status_change', field: 'order.status', oldValue: 'pre_reserva', newValue: 'evento_confirmado', description: 'Estado cambió de "Pre-reserva" a "Evento confirmado"' },
      { id: 13, timestamp: '2026-01-22T14:00:00', user: { name: 'Carlos', role: 'ADMIN' }, type: 'team_change', field: 'team', oldValue: '', newValue: 'equipo-b', description: 'Equipo asignado: Equipo B' },
    ],
  },
  {
    id: 3,
    name: 'La quinta de Mónica y César',
    description: '',
    enabled: true,
    deliveryMethod: 'Envío',
    city: 'San Pedro',
    deliveryDate: '',
    deliveryTime: '',
    returnDate: '',
    returnTime: '',
    team: '',
    vehicles: [],
    order: {
      id: 48,
      startDate: '2026-01-30T00:00:00',
      endDate: '2026-01-31T00:00:00',
      status: 'pre_reserva',
      notes: '',
      company: { tradeName: 'JB AMBIENTACIONES' },
      orderLines: [
        { quantity: 70, productName: 'Silla tiffany blanca', productCharacteristicName: 'Almohadon Blanco', chk: 0, i: 0, v: 0 },
      ],
      user: { email: 'jb@ambientaciones.com', client: { contactNumber: '3415554567', name: 'Juan' } },
      shipments: [],
    },
    history: [
      { id: 20, timestamp: '2026-01-15T10:00:00', user: { name: 'María López', role: 'USER' }, type: 'created', description: 'Evento creado' },
    ],
  },
  {
    id: 4,
    name: 'Club Náutico',
    description: 'Evento corporativo',
    enabled: true,
    deliveryMethod: 'Retiro',
    city: 'Buenos Aires',
    deliveryDate: '2026-02-14',
    deliveryTime: '09:00',
    returnDate: '2026-02-16',
    returnTime: '20:00',
    team: 'logistica',
    vehicles: ['utilitario-fiat'],
    order: {
      id: 49,
      startDate: '2026-02-15T00:00:00',
      endDate: '2026-02-16T00:00:00',
      status: 'en_proceso',
      notes: '',
      company: { tradeName: 'Eventos del Sol' },
      orderLines: [
        { quantity: 1, productName: 'Carpa 10x10', productCharacteristicName: null, chk: 2, i: 1, v: 0 },
        { quantity: 5, productName: 'Iluminación LED', productCharacteristicName: null, chk: 1, i: 0, v: 0 },
      ],
      user: { email: 'sol@eventos.com', client: { contactNumber: '1145678901', name: 'María' } },
      shipments: [],
    },
    history: [
      { id: 30, timestamp: '2026-01-10T08:30:00', user: { name: 'Carlos', role: 'ADMIN' }, type: 'created', description: 'Evento creado' },
      { id: 31, timestamp: '2026-01-12T15:00:00', user: { name: 'Carlos', role: 'ADMIN' }, type: 'status_change', field: 'order.status', oldValue: 'pre_reserva', newValue: 'evento_confirmado', description: 'Estado cambió de "Pre-reserva" a "Evento confirmado"' },
      { id: 32, timestamp: '2026-02-01T09:00:00', user: { name: 'Carlos', role: 'ADMIN' }, type: 'vehicle_change', field: 'vehicles', description: 'Vehículos actualizados: Utilitario Fiat' },
      { id: 33, timestamp: '2026-02-10T11:20:00', user: { name: 'Carlos', role: 'ADMIN' }, type: 'status_change', field: 'order.status', oldValue: 'evento_confirmado', newValue: 'en_proceso', description: 'Estado cambió de "Evento confirmado" a "En proceso"' },
      { id: 34, timestamp: '2026-02-11T14:00:00', user: { name: 'Carlos', role: 'ADMIN' }, type: 'check_change', description: 'CHK actualizado: Carpa 10x10 — CHK → OK' },
    ],
  },
  {
    id: 5,
    name: 'Estancia La Primavera',
    description: 'Casamiento',
    enabled: true,
    deliveryMethod: 'Envío',
    city: 'Pilar',
    deliveryDate: '',
    deliveryTime: '',
    returnDate: '2026-03-21',
    returnTime: '17:00',
    team: '',
    vehicles: [],
    order: {
      id: 50,
      startDate: '2026-03-20T00:00:00',
      endDate: '2026-03-21T00:00:00',
      status: 'pre_reserva',
      notes: 'Pendiente confirmación de fecha exacta',
      company: { tradeName: 'Bodas & Eventos' },
      orderLines: [
        { quantity: 1, productName: 'Pack Premium Boda', productCharacteristicName: null, chk: 0, i: 0, v: 0 },
        { quantity: 10, productName: 'Decoración floral', productCharacteristicName: null, chk: 0, i: 0, v: 0 },
      ],
      user: { email: 'ana@bodas.com', client: { contactNumber: '1156789012', name: 'Ana' } },
      shipments: [],
    },
    history: [
      { id: 40, timestamp: '2026-02-05T10:00:00', user: { name: 'María López', role: 'USER' }, type: 'created', description: 'Evento creado' },
      { id: 41, timestamp: '2026-02-05T10:05:00', user: { name: 'María López', role: 'USER' }, type: 'notes_edit', field: 'order.notes', description: 'Notas actualizadas' },
      { id: 42, timestamp: '2026-02-06T16:30:00', user: { name: 'Carlos', role: 'ADMIN' }, type: 'time_change', field: 'returnTime', description: 'Hora de retiro actualizada: 17:00' },
    ],
  },
  {
    id: 6,
    name: 'Centro de Convenciones',
    description: 'Feria industrial',
    enabled: true,
    deliveryMethod: 'Retiro',
    city: 'La Plata',
    deliveryDate: '2026-04-01',
    deliveryTime: '10:00',
    returnDate: '2026-04-02',
    returnTime: '22:00',
    team: 'montaje',
    vehicles: ['camioneta-ford', 'partner-peugeot'],
    order: {
      id: 51,
      startDate: '2026-04-01T00:00:00',
      endDate: '2026-04-02T00:00:00',
      status: 'cancelado',
      notes: 'Cancelado por el cliente',
      company: { tradeName: 'DS Producciones' },
      orderLines: [
        { quantity: 2, productName: 'Stand modular', productCharacteristicName: null, chk: 0, i: 0, v: 0 },
        { quantity: 4, productName: 'Pantalla LED', productCharacteristicName: null, chk: 0, i: 0, v: 0 },
      ],
      user: { email: 'ds@producciones.com', client: { contactNumber: '2216789012', name: 'Diego' } },
      shipments: [],
    },
    history: [
      { id: 50, timestamp: '2026-01-05T09:00:00', user: { name: 'Carlos', role: 'ADMIN' }, type: 'created', description: 'Evento creado' },
      { id: 51, timestamp: '2026-01-10T11:00:00', user: { name: 'Carlos', role: 'ADMIN' }, type: 'status_change', field: 'order.status', oldValue: 'pre_reserva', newValue: 'evento_confirmado', description: 'Estado cambió de "Pre-reserva" a "Evento confirmado"' },
      { id: 52, timestamp: '2026-02-01T08:00:00', user: { name: 'Carlos', role: 'ADMIN' }, type: 'status_change', field: 'order.status', oldValue: 'evento_confirmado', newValue: 'cancelado', description: 'Estado cambió de "Evento confirmado" a "Cancelado"' },
    ],
  },
]

// ---- Filter Options ----

const STATUS_OPTIONS = Object.entries(EVENT_STATUSES).map(([value, label]) => ({
  value,
  label,
}))

const COMPANY_OPTIONS = [...new Set(INITIAL_EVENTS.map((e) => e.order.company.tradeName))]
  .sort()
  .map((name) => ({ value: name, label: name }))

const DELIVERY_METHOD_OPTIONS = [
  { value: 'Envío', label: 'Envío' },
  { value: 'Retiro', label: 'Retiro' },
]

// ---- Teams & Vehicles ----

const TEAMS = [
  { value: 'equipo-a', label: 'Equipo A' },
  { value: 'equipo-b', label: 'Equipo B' },
  { value: 'logistica', label: 'Logística' },
  { value: 'montaje', label: 'Montaje' },
]

const VEHICLES = [
  { id: 'camioneta-ford', label: 'Camioneta Ford' },
  { id: 'utilitario-fiat', label: 'Utilitario Fiat' },
  { id: 'camion-mercedes', label: 'Camión Mercedes' },
  { id: 'partner-peugeot', label: 'Partner Peugeot' },
]

const MAX_VISIBLE_ITEMS = 12

// ---- Status Dropdown ----

function StatusDropdown({ status, onStatusChange, isAdmin }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useClickOutside(ref, () => setOpen(false), open)

  if (!isAdmin) {
    return (
      <StatusBadge variant={STATUS_VARIANTS[status]}>
        {EVENT_STATUSES[status]}
      </StatusBadge>
    )
  }

  return (
    <div className="page-events__status-dropdown" ref={ref} onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        className="page-events__status-trigger"
        onClick={() => setOpen((prev) => !prev)}
      >
        <StatusBadge variant={STATUS_VARIANTS[status]}>
          {EVENT_STATUSES[status]}
        </StatusBadge>
      </button>
      {open && (
        <div className="page-events__status-menu">
          {Object.entries(EVENT_STATUSES).map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`page-events__status-option${key === status ? ' page-events__status-option--active' : ''}`}
              onClick={() => {
                onStatusChange(key)
                setOpen(false)
              }}
            >
              <StatusBadge variant={STATUS_VARIANTS[key]}>
                {label}
              </StatusBadge>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// ---- Event Card ----

function EventCard({ event, index, onStatusChange, onNotesChange, onCardClick, isAdmin }) {
  const { order } = event
  const hasMoreItems = order.orderLines.length > MAX_VISIBLE_ITEMS
  const remainingCount = order.orderLines.length - MAX_VISIBLE_ITEMS
  const visibleItems = hasMoreItems
    ? order.orderLines.slice(0, MAX_VISIBLE_ITEMS)
    : order.orderLines

  const hasNotes = !!order.notes
  const [editingNotes, setEditingNotes] = useState(false)
  const [notesValue, setNotesValue] = useState(order.notes)

  useEffect(() => {
    setNotesValue(order.notes)
  }, [order.notes])

  const handleNotesBlur = () => {
    setEditingNotes(false)
    if (notesValue !== order.notes) {
      onNotesChange(event.id, notesValue)
    }
  }

  const handleNotesKeyDown = (e) => {
    if (e.key === 'Escape') {
      setEditingNotes(false)
      setNotesValue(order.notes)
    }
  }

  return (
    <Card
      padding={false}
      className={`page-events__card ${CARD_STATUS_STYLES[order.status] || ''}`}
      style={{ '--card-index': index, cursor: 'pointer' }}
      onClick={() => onCardClick?.(event)}
    >
      <Card.Header className="page-events__card-header">
        <div className="page-events__card-header-top">
          <div className="page-events__card-header-left">
            {isAdmin && (
              <span className="page-events__grip">
                <GripVertical size={16} />
              </span>
            )}
            <span className="page-events__company">{order.company.tradeName}</span>
            <span className="page-events__contact">
              <User size={14} />
              {order.user.client.name}
            </span>
          </div>
          <StatusDropdown
            status={order.status}
            onStatusChange={(newStatus) => onStatusChange(event.id, newStatus)}
            isAdmin={isAdmin}
          />
        </div>
        <div className="page-events__card-location-row">
          <span className="page-events__location">{event.city} - {event.name}</span>
          <span className="page-events__dates">
            <CalendarRange size={14} />
            {formatDate(order.startDate)} - {formatDate(order.endDate)}
          </span>
        </div>
      </Card.Header>

      <Card.Body className="page-events__card-body">
        {/* Delivery / Return date+time */}
        <div className="page-events__datetime-row">
          <div className="page-events__datetime-field">
            <span className="page-events__datetime-label">Entrega:</span>
            <span>
              {event.deliveryDate || event.deliveryTime
                ? `${event.deliveryDate ? formatDate(event.deliveryDate) : '—'} ${event.deliveryTime || ''}`
                : 'Sin definir'}
            </span>
          </div>
          <div className="page-events__datetime-field">
            <span className="page-events__datetime-label">Retiro:</span>
            <span>
              {event.returnDate || event.returnTime
                ? `${event.returnDate ? formatDate(event.returnDate) : '—'} ${event.returnTime || ''}`
                : 'Sin definir'}
            </span>
          </div>
          <div className="page-events__datetime-field">
            <span className="page-events__datetime-label">Envío:</span>
            <span>{event.deliveryMethod}</span>
          </div>
        </div>

        {/* Notes */}
        {editingNotes && isAdmin ? (
          <textarea
            className="page-events__notes-textarea"
            value={notesValue}
            onChange={(e) => setNotesValue(e.target.value)}
            onBlur={handleNotesBlur}
            onKeyDown={handleNotesKeyDown}
            onClick={(e) => e.stopPropagation()}
            autoFocus
          />
        ) : (
          <div
            className={`page-events__notes ${hasNotes ? 'page-events__notes--has-content' : ''}${isAdmin ? ' page-events__notes--editable' : ''}`}
            onClick={isAdmin ? (e) => { e.stopPropagation(); setEditingNotes(true) } : undefined}
          >
            {hasNotes ? (
              <p className="page-events__notes-text">{order.notes}</p>
            ) : (
              <p className="page-events__notes-text page-events__notes-text--empty">
                <MessageSquareOff size={14} />
                {isAdmin ? 'Click para agregar notas' : 'Sin notas'}
              </p>
            )}
          </div>
        )}

        <ul className="page-events__items">
          {visibleItems.map((line, i) => (
            <li key={i} className="page-events__item">
              <span className="page-events__item-qty">{formatNumber(line.quantity)}</span>
              <span className="page-events__item-product">{line.productName}</span>
              {line.productCharacteristicName && (
                <>
                  <span className="page-events__item-separator">&middot;</span>
                  <span className="page-events__item-detail">{line.productCharacteristicName}</span>
                </>
              )}
            </li>
          ))}
        </ul>
        {hasMoreItems && (
          <span className="page-events__item-more">+{remainingCount} más</span>
        )}
      </Card.Body>

      {/* Team & Vehicle labels */}
      {(event.team || event.vehicles?.length > 0) && (
        <div className="page-events__card-assignments">
          {event.team && (
            <span className="page-events__card-assignment-tag">
              {TEAMS.find((t) => t.value === event.team)?.label || event.team}
            </span>
          )}
          {event.vehicles?.map((v) => (
            <span key={v} className="page-events__card-assignment-tag page-events__card-assignment-tag--vehicle">
              {VEHICLES.find((ve) => ve.id === v)?.label || v}
            </span>
          ))}
        </div>
      )}

    </Card>
  )
}

// ---- Sortable Event Card wrapper ----

function SortableEventCard({ event, index, onStatusChange, onNotesChange, onCardClick, isAdmin }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: event.id,
    transition: { duration: 150, easing: 'cubic-bezier(0.25, 1, 0.5, 1)' },
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`page-events__card-wrapper${isDragging ? ' page-events__card-wrapper--dragging' : ''}`}
      {...attributes}
      {...listeners}
    >
      <EventCard
        event={event}
        index={index}
        onStatusChange={onStatusChange}
        onNotesChange={onNotesChange}
        onCardClick={onCardClick}
        isAdmin={isAdmin}
      />
    </div>
  )
}

// ---- History Timeline ----

function HistoryTimeline({ history }) {
  const sorted = history.slice().sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
  const grouped = groupByDate(sorted)

  return (
    <div className="page-events__history-timeline">
      {grouped.map(({ label, entries }) => (
        <div key={label} className="page-events__history-group">
          <span className="page-events__history-group-label">{label}</span>
          <div className="page-events__history-entries">
            {entries.map((entry) => (
              <div key={entry.id} className="page-events__history-entry">
                <span className={`page-events__history-dot page-events__history-dot--${entry.type}`} />
                <div className="page-events__history-entry-content">
                  <div className="page-events__history-entry-header">
                    <span className="page-events__history-time">
                      {formatTime(entry.timestamp)}
                    </span>
                    <span className="page-events__history-user">
                      {entry.user.name}
                    </span>
                  </div>
                  <p className="page-events__history-description">
                    {entry.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

// ---- Event History Modal ----

function EventHistoryModal({ isOpen, onClose, event }) {
  if (!event) return null
  const history = event.history || []

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="md">
      <Modal.Header>
        <Modal.Title>Historial de cambios</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {history.length === 0 ? (
          <p className="page-events__history-empty">Sin cambios registrados</p>
        ) : (
          <HistoryTimeline history={history} />
        )}
      </Modal.Body>
      <Modal.Footer align="right">
        <Button variant="text" color="secondary" size="md" onClick={onClose}>
          Cerrar
        </Button>
      </Modal.Footer>
    </Modal>
  )
}

// ---- Event Detail Modal ----

const BASE_PRODUCT_COLUMNS = [
  {
    key: 'quantity',
    header: 'Cant.',
    width: '70px',
    align: 'center',
    render: (value) => <span className="page-events__modal-qty">{formatNumber(value)}</span>,
  },
  {
    key: 'productName',
    header: 'Producto',
    minWidth: '160px',
  },
  {
    key: 'productCharacteristicName',
    header: 'Característica',
    width: '160px',
    render: (value) => value || <span className="page-events__modal-empty">-</span>,
  },
]

function VehicleMultiSelect({ selected, onChange, isAdmin }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useClickOutside(ref, () => setOpen(false), open)

  const toggleVehicle = (vehicleId) => {
    const next = selected.includes(vehicleId)
      ? selected.filter((v) => v !== vehicleId)
      : [...selected, vehicleId]
    onChange(next)
  }

  const selectedVehicles = VEHICLES.filter((v) => selected.includes(v.id))

  if (!isAdmin) {
    return (
      <span className="page-events__modal-info-value">
        {selectedVehicles.length > 0 ? selectedVehicles.map((v) => v.label).join(', ') : (
          <span className="page-events__modal-info-value--placeholder">Sin asignar</span>
        )}
      </span>
    )
  }

  return (
    <div className="page-events__vehicle-select" ref={ref}>
      <button
        type="button"
        className="page-events__vehicle-trigger"
        onClick={() => setOpen((prev) => !prev)}
      >
        <span>{selectedVehicles.length > 0 ? selectedVehicles.map((v) => v.label).join(', ') : 'Seleccionar vehículos'}</span>
        <ChevronDown size={14} />
      </button>
      {open && (
        <div className="page-events__vehicle-menu">
          {VEHICLES.map((vehicle) => {
            const isSelected = selected.includes(vehicle.id)
            return (
              <button
                key={vehicle.id}
                type="button"
                className={`page-events__vehicle-option${isSelected ? ' page-events__vehicle-option--active' : ''}`}
                onClick={() => toggleVehicle(vehicle.id)}
              >
                <span className="page-events__vehicle-option-check">
                  {isSelected && <Check size={14} />}
                </span>
                {vehicle.label}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

function EventDetailModal({ isOpen, onClose, event, onStatusChange, onNotesChange, onTimeChange, onTeamChange, onVehiclesChange, onCheckChange, onOpenHistory, isAdmin }) {
  const toast = useToast()
  const [editingNotes, setEditingNotes] = useState(false)
  const [notesValue, setNotesValue] = useState('')

  useEffect(() => {
    if (event) {
      setNotesValue(event.order.notes || '')
    }
  }, [event])

  if (!event) return null

  const { order } = event

  const handleNotesSave = () => {
    setEditingNotes(false)
    if (notesValue !== order.notes) {
      onNotesChange(event.id, notesValue)
      toast.success('Notas actualizadas')
    }
  }

  // Build product columns with CHK/I/V
  const checkColumns = ['chk', 'i', 'v'].map((col) => ({
    key: col,
    header: col.toUpperCase(),
    width: '60px',
    align: 'center',
    render: (value, row) => {
      const rowIndex = order.orderLines.indexOf(row)
      return (
        <TristateIcon
          value={value}
          onChange={(v) => onCheckChange(event.id, rowIndex, col, v)}
          disabled={!isAdmin}
        />
      )
    },
  }))

  const productColumns = [...BASE_PRODUCT_COLUMNS, ...checkColumns]

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="xl">
      <Modal.Header>
        <Modal.Title>{event.name}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <div className="page-events__modal-content">
          {/* Event Info Header */}
          <div className="page-events__modal-info-grid">
            <div className="page-events__modal-info-item">
              <span className="page-events__modal-info-label">Empresa</span>
              <span className="page-events__modal-info-value">{order.company.tradeName}</span>
            </div>
            <div className="page-events__modal-info-item">
              <span className="page-events__modal-info-label">Contacto</span>
              <span className="page-events__modal-info-value">
                <User size={14} />
                {order.user.client.name} - {order.user.client.contactNumber}
              </span>
            </div>
            <div className="page-events__modal-info-item">
              <span className="page-events__modal-info-label">Ubicación</span>
              <span className="page-events__modal-info-value">
                <MapPin size={14} />
                {event.city}
              </span>
            </div>
            <div className="page-events__modal-info-item">
              <span className="page-events__modal-info-label">Tipo de envío</span>
              <span className="page-events__modal-info-value">
                <Truck size={14} />
                {event.deliveryMethod}
              </span>
            </div>
          </div>

          {/* Status, Event dates, Delivery & Return */}
          <div className="page-events__modal-dates-row">
            <div className="page-events__modal-info-item">
              <span className="page-events__modal-info-label">Estado</span>
              <StatusDropdown
                status={order.status}
                onStatusChange={(newStatus) => onStatusChange(event.id, newStatus)}
                isAdmin={isAdmin}
              />
            </div>
            <div className="page-events__modal-info-item">
              <span className="page-events__modal-info-label">
                <CalendarRange size={14} />
                Fecha evento
              </span>
              <span className="page-events__modal-info-value">
                {formatDate(order.startDate)} - {formatDate(order.endDate)}
              </span>
            </div>
            <div className="page-events__modal-info-item">
              <span className="page-events__modal-info-label">
                <Truck size={14} />
                Fecha de entrega
              </span>
              {isAdmin ? (
                <div className="page-events__modal-datetime-inputs">
                  <Datepicker
                    value={event.deliveryDate || ''}
                    onChange={(e) => onTimeChange(event.id, 'deliveryDate', e.target.value)}
                    name="deliveryDate"
                  />
                  <Timepicker
                    value={event.deliveryTime || ''}
                    onChange={(e) => onTimeChange(event.id, 'deliveryTime', e.target.value)}
                    name="deliveryTime"
                  />
                </div>
              ) : (
                <span className="page-events__modal-info-value">
                  {event.deliveryDate || event.deliveryTime
                    ? `${event.deliveryDate ? formatDate(event.deliveryDate) : '—'} ${event.deliveryTime || ''}`
                    : 'Sin definir'}
                </span>
              )}
            </div>
            <div className="page-events__modal-info-item">
              <span className="page-events__modal-info-label">
                <Truck size={14} style={{ transform: 'scaleX(-1)' }} />
                Fecha de retiro
              </span>
              {isAdmin ? (
                <div className="page-events__modal-datetime-inputs">
                  <Datepicker
                    value={event.returnDate || ''}
                    onChange={(e) => onTimeChange(event.id, 'returnDate', e.target.value)}
                    name="returnDate"
                  />
                  <Timepicker
                    value={event.returnTime || ''}
                    onChange={(e) => onTimeChange(event.id, 'returnTime', e.target.value)}
                    name="returnTime"
                  />
                </div>
              ) : (
                <span className="page-events__modal-info-value">
                  {event.returnDate || event.returnTime
                    ? `${event.returnDate ? formatDate(event.returnDate) : '—'} ${event.returnTime || ''}`
                    : 'Sin definir'}
                </span>
              )}
            </div>
          </div>

          {/* Team & Vehicle assignments */}
          <div className="page-events__modal-assignments">
            <div className="page-events__modal-info-item">
              <span className="page-events__modal-info-label">Equipo asignado</span>
              {isAdmin ? (
                <Select
                  placeholder="Seleccionar equipo"
                  value={event.team || ''}
                  onChange={(e) => onTeamChange(event.id, e.target.value)}
                  options={TEAMS}
                />
              ) : (
                <span className="page-events__modal-info-value">
                  {TEAMS.find((t) => t.value === event.team)?.label || (
                    <span className="page-events__modal-info-value--placeholder">Sin asignar</span>
                  )}
                </span>
              )}
            </div>
            <div className="page-events__modal-info-item">
              <span className="page-events__modal-info-label">Vehículos asignados</span>
              <VehicleMultiSelect
                selected={event.vehicles || []}
                onChange={(vehicles) => onVehiclesChange(event.id, vehicles)}
                isAdmin={isAdmin}
              />
            </div>
          </div>

          {/* Notes */}
          <div className="page-events__modal-section">
            <h4 className="page-events__modal-section-title">Notas</h4>
            {editingNotes && isAdmin ? (
              <textarea
                className="page-events__notes-textarea page-events__notes-textarea--modal"
                value={notesValue}
                onChange={(e) => setNotesValue(e.target.value)}
                onBlur={handleNotesSave}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setEditingNotes(false)
                    setNotesValue(order.notes || '')
                  }
                }}
                autoFocus
                rows={3}
              />
            ) : (
              <div
                className={`page-events__modal-notes${isAdmin ? ' page-events__modal-notes--editable' : ''}${!order.notes ? ' page-events__modal-notes--empty' : ''}`}
                onClick={isAdmin ? () => setEditingNotes(true) : undefined}
              >
                {order.notes ? (
                  <p>{order.notes}</p>
                ) : (
                  <p className="page-events__modal-notes--empty">
                    {isAdmin ? 'Click para agregar notas' : 'Sin notas'}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Products Table with CHK/I/V */}
          <div className="page-events__modal-section">
            <h4 className="page-events__modal-section-title">
              Productos ({order.orderLines.length})
            </h4>
            <Table
              columns={productColumns}
              data={order.orderLines}
              keyField="productName"
              tableClassName="page-events__modal-table"
            />
          </div>
        </div>
      </Modal.Body>
      <Modal.Footer align="between">
        <div className="page-events__modal-footer-left">
          <Button variant="text" color="secondary" size="md" onClick={onClose}>
            Cerrar
          </Button>
          {isAdmin && (
            <Button variant="outlined" color="secondary" size="md" icon={History} onClick={() => onOpenHistory(event)}>
              Historial
            </Button>
          )}
        </div>
        <Button variant="filled" color="primary" size="md" onClick={() => {
          toast.success('Cambios guardados')
          onClose()
        }}>
          Guardar cambios
        </Button>
      </Modal.Footer>
    </Modal>
  )
}

// ---- Main Component ----

function EventList() {
  const { filters, setFilter, clearFilters, hasFilters } = useListFilters({
    selectedCompany: '', selectedStatus: '', filterDeliveryDate: '', filterReturnDate: '', filterEventDate: '', selectedDeliveryMethod: '',
  })
  const { selectedCompany, selectedStatus, filterDeliveryDate, filterReturnDate, filterEventDate, selectedDeliveryMethod } = filters
  const [events, setEvents] = useState(INITIAL_EVENTS)
  const [activeId, setActiveId] = useState(null)
  const [selectedEventId, setSelectedEventId] = useState(null)
  const [historyEventId, setHistoryEventId] = useState(null)
  const { isAdmin, user, role } = useAuth()
  const toast = useToast()

  // Derive fresh event from state
  const selectedEvent = selectedEventId ? events.find((e) => e.id === selectedEventId) || null : null
  const historyEvent = historyEventId ? events.find((e) => e.id === historyEventId) || null : null

  const filteredEvents = events.filter((event) => {
    // Company filter
    if (selectedCompany && event.order.company.tradeName !== selectedCompany) return false
    // Status filter
    if (selectedStatus && event.order.status !== selectedStatus) return false
    // Delivery date filter
    if (filterDeliveryDate && event.deliveryDate !== filterDeliveryDate) return false
    // Return date filter
    if (filterReturnDate && event.returnDate !== filterReturnDate) return false
    // Event date filter (matches if the selected date falls within the event range)
    if (filterEventDate) {
      const filterDate = new Date(filterEventDate)
      const eventStart = new Date(event.order.startDate)
      const eventEnd = new Date(event.order.endDate)
      if (filterDate < eventStart || filterDate > eventEnd) return false
    }
    // Delivery method filter
    if (selectedDeliveryMethod && event.deliveryMethod !== selectedDeliveryMethod) return false
    return true
  })


  const handleStatusChange = (eventId, newStatus) => {
    setEvents((prev) => prev.map((e) => {
      if (e.id !== eventId) return e

      // Validation: cannot finalize without all V = 2
      if (newStatus === 'finalizado') {
        const allVDone = e.order.orderLines.every((line) => line.v === 2)
        if (!allVDone) {
          toast.warning('No se puede finalizar: todos los productos deben tener V completado')
          return e
        }
      }

      const oldStatus = e.order.status
      const entry = createHistoryEntry(
        { name: user.name, role },
        'status_change',
        `Estado cambió de "${EVENT_STATUSES[oldStatus]}" a "${EVENT_STATUSES[newStatus]}"`,
        { field: 'order.status', oldValue: oldStatus, newValue: newStatus },
      )

      return {
        ...e,
        order: { ...e.order, status: newStatus },
        history: [...(e.history || []), entry],
      }
    }))
  }

  const handleNotesChange = (eventId, notes) => {
    setEvents((prev) => prev.map((e) => {
      if (e.id !== eventId) return e
      const entry = createHistoryEntry(
        { name: user.name, role },
        'notes_edit',
        'Notas actualizadas',
        { field: 'order.notes' },
      )
      return {
        ...e,
        order: { ...e.order, notes },
        history: [...(e.history || []), entry],
      }
    }))
  }

  const handleTimeChange = (eventId, field, value) => {
    setEvents((prev) => prev.map((e) => {
      if (e.id !== eventId) return e
      const fieldLabels = {
        deliveryDate: 'Fecha de entrega',
        deliveryTime: 'Hora de entrega',
        returnDate: 'Fecha de retiro',
        returnTime: 'Hora de retiro',
      }
      const entry = createHistoryEntry(
        { name: user.name, role },
        'time_change',
        `${fieldLabels[field] || field} actualizada: ${value || 'sin definir'}`,
        { field },
      )
      return {
        ...e,
        [field]: value,
        history: [...(e.history || []), entry],
      }
    }))
  }

  const handleTeamChange = (eventId, team) => {
    setEvents((prev) => prev.map((e) => {
      if (e.id !== eventId) return e
      const teamLabel = TEAMS.find((t) => t.value === team)?.label || 'Sin asignar'
      const entry = createHistoryEntry(
        { name: user.name, role },
        'team_change',
        team ? `Equipo asignado: ${teamLabel}` : 'Equipo removido',
        { field: 'team', oldValue: e.team, newValue: team },
      )
      return {
        ...e,
        team,
        history: [...(e.history || []), entry],
      }
    }))
  }

  const handleVehiclesChange = (eventId, vehicles) => {
    setEvents((prev) => prev.map((e) => {
      if (e.id !== eventId) return e
      const vehicleLabels = vehicles
        .map((vid) => VEHICLES.find((v) => v.id === vid)?.label || vid)
        .join(', ')
      const entry = createHistoryEntry(
        { name: user.name, role },
        'vehicle_change',
        vehicles.length > 0 ? `Vehículos actualizados: ${vehicleLabels}` : 'Vehículos removidos',
        { field: 'vehicles' },
      )
      return {
        ...e,
        vehicles,
        history: [...(e.history || []), entry],
      }
    }))
  }

  const handleCheckStateChange = (eventId, lineIndex, column, newValue) => {
    setEvents((prev) => prev.map((e) => {
      if (e.id !== eventId) return e

      const newOrderLines = e.order.orderLines.map((line, idx) =>
        idx === lineIndex ? { ...line, [column]: newValue } : line,
      )

      const updatedEvent = {
        ...e,
        order: { ...e.order, orderLines: newOrderLines },
      }

      // History entry for check change
      const productName = e.order.orderLines[lineIndex]?.productName || ''
      const entry = createHistoryEntry(
        { name: user.name, role },
        'check_change',
        `${column.toUpperCase()} actualizado: ${productName} → ${TRISTATE_LABELS[newValue]}`,
      )
      updatedEvent.history = [...(e.history || []), entry]

      // Business logic: auto "Pedido listo" when all CHK = 2
      const allChkDone = newOrderLines.every((line) => line.chk === 2)
      const currentStatus = e.order.status
      if (allChkDone && currentStatus !== 'pedido_listo' && currentStatus !== 'entregado' && currentStatus !== 'finalizado') {
        updatedEvent.order = { ...updatedEvent.order, status: 'pedido_listo' }
        const statusEntry = createHistoryEntry(
          { name: 'Sistema', role: 'SYSTEM' },
          'status_change',
          `Estado cambió automáticamente a "Pedido listo" (todos los CHK completados)`,
          { field: 'order.status', oldValue: currentStatus, newValue: 'pedido_listo' },
        )
        updatedEvent.history = [...updatedEvent.history, statusEntry]
        toast.success('Todos los productos chequeados — estado cambiado a "Pedido listo"')
      }

      return updatedEvent
    }))
  }

  // DnD setup
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const handleDragStart = (event) => {
    setActiveId(event.active.id)
  }

  const handleDragEnd = (event) => {
    const { active, over } = event
    setActiveId(null)
    if (active.id !== over?.id) {
      setEvents((prev) => {
        const oldIndex = prev.findIndex((e) => e.id === active.id)
        const newIndex = prev.findIndex((e) => e.id === over.id)
        return arrayMove(prev, oldIndex, newIndex)
      })
    }
  }

  const handleDragCancel = () => {
    setActiveId(null)
  }

  const activeEvent = events.find((e) => e.id === activeId)

  const handleCardClick = (event) => {
    setSelectedEventId(event.id)
  }

  const handleOpenHistory = (event) => {
    setHistoryEventId(event.id)
  }

  const renderGrid = () => (
    <div className="page-events__grid">
      {filteredEvents.map((event, index) => (
        <EventCard
          key={event.id}
          event={event}
          index={index}
          onStatusChange={handleStatusChange}
          onNotesChange={handleNotesChange}
          onCardClick={handleCardClick}
          isAdmin={isAdmin}
        />
      ))}
    </div>
  )

  const renderSortableGrid = () => (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <SortableContext items={filteredEvents.map((e) => e.id)} strategy={rectSortingStrategy}>
        <div className="page-events__grid">
          {filteredEvents.map((event, index) => (
            <SortableEventCard
              key={event.id}
              event={event}
              index={index}
              onStatusChange={handleStatusChange}
              onNotesChange={handleNotesChange}
              onCardClick={handleCardClick}
              isAdmin={isAdmin}
            />
          ))}
        </div>
      </SortableContext>
      <DragOverlay dropAnimation={{ duration: 200, easing: 'cubic-bezier(0.18, 0.67, 0.6, 1.22)' }}>
        {activeEvent ? (
          <div className="page-events__card-wrapper page-events__card-wrapper--overlay">
            <EventCard
              event={activeEvent}
              index={0}
              onStatusChange={() => {}}
              onNotesChange={() => {}}
              isAdmin={false}
            />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )

  return (
    <div className="page-events">
      <SectionHeader
        icon={CalendarDays}
        title="Eventos"
        subtitle="Vista general de todos los eventos programados."
      />

      <FilterToolbar onClear={clearFilters} showClear={hasFilters}>
        <FilterToolbar.Field className="filter-toolbar__field--select">
          <Select
            placeholder="Todas las empresas"
            value={selectedCompany}
            onChange={(e) => setFilter('selectedCompany', e.target.value)}
            options={COMPANY_OPTIONS}
          />
        </FilterToolbar.Field>
        <FilterToolbar.Field className="filter-toolbar__field--select">
          <Select
            placeholder="Todos los estados"
            value={selectedStatus}
            onChange={(e) => setFilter('selectedStatus', e.target.value)}
            options={STATUS_OPTIONS}
          />
        </FilterToolbar.Field>
        <FilterToolbar.Field className="filter-toolbar__field--date">
          <Datepicker
            label="Fecha de entrega"
            value={filterDeliveryDate}
            onChange={(e) => setFilter('filterDeliveryDate', e.target.value)}
            name="filterDeliveryDate"
          />
        </FilterToolbar.Field>
        <FilterToolbar.Field className="filter-toolbar__field--date">
          <Datepicker
            label="Fecha de devolución"
            value={filterReturnDate}
            onChange={(e) => setFilter('filterReturnDate', e.target.value)}
            name="filterReturnDate"
          />
        </FilterToolbar.Field>
        <FilterToolbar.Field className="filter-toolbar__field--date">
          <Datepicker
            label="Fecha de evento"
            value={filterEventDate}
            onChange={(e) => setFilter('filterEventDate', e.target.value)}
            name="filterEventDate"
          />
        </FilterToolbar.Field>
        <FilterToolbar.Field className="filter-toolbar__field--select">
          <Select
            placeholder="Tipo de envío"
            value={selectedDeliveryMethod}
            onChange={(e) => setFilter('selectedDeliveryMethod', e.target.value)}
            options={DELIVERY_METHOD_OPTIONS}
          />
        </FilterToolbar.Field>
      </FilterToolbar>

      {filteredEvents.length === 0 ? (
        <EmptyState
          icon={CalendarSearch}
          title="No se encontraron eventos"
          description="Intenta con otro rango de fechas"
          onAction={clearFilters}
        />
      ) : isAdmin ? renderSortableGrid() : renderGrid()}

      {/* Event Detail Modal */}
      <EventDetailModal
        isOpen={!!selectedEvent}
        onClose={() => setSelectedEventId(null)}
        event={selectedEvent}
        onStatusChange={handleStatusChange}
        onNotesChange={handleNotesChange}
        onTimeChange={handleTimeChange}
        onTeamChange={handleTeamChange}
        onVehiclesChange={handleVehiclesChange}
        onCheckChange={handleCheckStateChange}
        onOpenHistory={handleOpenHistory}
        isAdmin={isAdmin}
      />

      {/* Event History Modal */}
      <EventHistoryModal
        isOpen={!!historyEvent}
        onClose={() => setHistoryEventId(null)}
        event={historyEvent}
      />
    </div>
  )
}

export default EventList
