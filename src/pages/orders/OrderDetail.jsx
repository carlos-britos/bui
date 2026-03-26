import { useState, useRef, useCallback, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useListFilters } from '@/hooks/useListFilters'
import {
  Pencil,
  X,
  Save,
  CheckCircle,
  AlertTriangle,
  CalendarSearch,
  AlertCircle,
  Plus,
  Trash2,
  PackageSearch,
  Search,
  Check,
  MessageSquare,
  Minus,
  FileImage,
  ClipboardList,
  CircleAlert,
  RotateCcw,
  Clock,
} from 'lucide-react'
import { toJpeg } from 'html-to-image'
import BackButton from '@/components/ui/BackButton/BackButton'
import Card from '@/components/ui/Card/Card'
import DataRow from '@/components/ui/DataRow/DataRow'
import Button from '@/components/ui/Button/Button'
import Select from '@/components/ui/Select/Select'
import Input from '@/components/ui/Input/Input'
import Datepicker from '@/components/ui/Datepicker/Datepicker'
import Table from '@/components/ui/Table/Table'
import Modal from '@/components/ui/Modal/Modal'
import EmptyState from '@/components/ui/EmptyState/EmptyState'
import StatusProgress from '@/components/ui/StatusProgress/StatusProgress'
import CollapsibleSection from '@/components/ui/CollapsibleSection/CollapsibleSection'
import Tooltip from '@/components/ui/Tooltip/Tooltip'
import Alert from '@/components/ui/Alert/Alert'
import AdminOnly from '@/components/auth/AdminOnly'
import UserOnly from '@/components/auth/UserOnly'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/hooks/useToast'
import { formatPrice, formatNumber, formatDate } from '@/utils/formatters'
import { useFormValidation } from '@/hooks/useFormValidation'
import OrderQuoteImage from './OrderQuoteImage'

// ---- Mock Data (aligned with GET_ORDER_DETAIL & CREATE_ORDER) ----

const DELIVERY_METHODS = [
  { value: 'retiro_deposito', label: 'Retira por depósito' },
  { value: 'envio', label: 'Envío' },
]

const COMPANIES = [
  { value: '1', label: 'ZISHA RENTAL' },
  { value: '2', label: 'JB AMBIENTACIONES' },
  { value: '3', label: 'Eventos del Sol' },
  { value: '4', label: 'Bodas & Eventos' },
  { value: '5', label: 'Catering Elegance' },
]

const PAYMENT_METHODS = [
  { value: '1', label: 'Transferencia' },
  { value: '2', label: 'Efectivo' },
  { value: '3', label: 'Cheque' },
  { value: '4', label: 'Tarjeta de crédito' },
]

// Empresa asignada al usuario (mockeado)
const USER_COMPANY = { value: '2', label: 'JB AMBIENTACIONES' }

// ---- Price Lists (aligned with GET_PRICE_LISTS) ----
const PRICE_LISTS = [
  {
    id: 1,
    name: 'Febrero 2026',
    startDate: '2026-01-01',
    endDate: '2026-03-31',
    priceListItems: [
      { id: 1, product: { id: 1 }, price: { value: 6900 } },
      { id: 2, product: { id: 2 }, price: { value: 6900 } },
      { id: 3, product: { id: 3 }, price: { value: 6900 } },
      { id: 4, product: { id: 4 }, price: { value: 6900 } },
      { id: 5, product: { id: 5 }, price: { value: 7500 } },
      { id: 6, product: { id: 6 }, price: { value: 8100 } },
      { id: 7, product: { id: 7 }, price: { value: 8100 } },
      { id: 8, product: { id: 8 }, price: { value: 5800 } },
      { id: 9, product: { id: 9 }, price: { value: 40000 } },
      { id: 10, product: { id: 10 }, price: { value: 56000 } },
    ],
  },
  {
    id: 2,
    name: 'Temporada Alta 2026',
    startDate: '2026-04-01',
    endDate: '2026-12-31',
    priceListItems: [
      { id: 11, product: { id: 1 }, price: { value: 7700 } },
      { id: 12, product: { id: 2 }, price: { value: 7700 } },
      { id: 13, product: { id: 3 }, price: { value: 7700 } },
      { id: 14, product: { id: 4 }, price: { value: 7700 } },
      { id: 15, product: { id: 5 }, price: { value: 8500 } },
      { id: 16, product: { id: 6 }, price: { value: 9000 } },
      { id: 17, product: { id: 7 }, price: { value: 9000 } },
      { id: 18, product: { id: 8 }, price: { value: 6500 } },
      { id: 19, product: { id: 9 }, price: { value: 45000 } },
      { id: 20, product: { id: 10 }, price: { value: 63000 } },
    ],
  },
]

// Product catalog aligned with GET_PRODUCT_LIST query structure
const PRODUCT_CATALOG = [
  {
    id: 1, name: 'Silla Tiffany Cristal', order: 1, pax: 1, cmb: 0.04,
    productCategory: { id: 1, name: 'Sillas' },
    productCharacteristics: [{ id: 1, name: 'Almohadón Blanco', description: '' }, { id: 2, name: 'Almohadón Negro', description: '' }],
    picture: '/images/products/silla-tiffany-cristal.png',
    smallPicture: '/images/products/silla-tiffany-cristal.png',
    thumbPicture: '/images/products/silla-tiffany-cristal.png',
    stock: { value: 250, stockConditions: [{ name: 'Buen estado', value: 250 }] },
    tag: { id: 1, name: 'Premium' },
    defaultPrice: 7700,
  },
  {
    id: 2, name: 'Silla Tiffany Negra', order: 2, pax: 1, cmb: 0.04,
    productCategory: { id: 1, name: 'Sillas' },
    productCharacteristics: [{ id: 2, name: 'Almohadón Negro', description: '' }],
    picture: '/images/products/silla-tiffany-negra.png',
    smallPicture: '/images/products/silla-tiffany-negra.png',
    thumbPicture: '/images/products/silla-tiffany-negra.png',
    stock: { value: 250, stockConditions: [{ name: 'Buen estado', value: 250 }] },
    tag: null,
    defaultPrice: 7700,
  },
  {
    id: 3, name: 'Silla Tiffany Bronce', order: 3, pax: 1, cmb: 0.04,
    productCategory: { id: 1, name: 'Sillas' },
    productCharacteristics: [{ id: 1, name: 'Almohadón Blanco', description: '' }],
    picture: '/images/products/silla-tiffany-bronce.png',
    smallPicture: '/images/products/silla-tiffany-bronce.png',
    thumbPicture: '/images/products/silla-tiffany-bronce.png',
    stock: { value: 220, stockConditions: [{ name: 'Buen estado', value: 220 }] },
    tag: { id: 4, name: 'Rústico' },
    defaultPrice: 7700,
  },
  {
    id: 4, name: 'Silla Tiffany Blanca', order: 4, pax: 1, cmb: 0.04,
    productCategory: { id: 1, name: 'Sillas' },
    productCharacteristics: [{ id: 1, name: 'Almohadón Blanco', description: '' }],
    picture: '/images/products/silla-tiffany-blanca.png',
    smallPicture: '/images/products/silla-tiffany-blanca.png',
    thumbPicture: '/images/products/silla-tiffany-blanca.png',
    stock: { value: 60, stockConditions: [{ name: 'Buen estado', value: 60 }] },
    tag: { id: 3, name: 'Clásico' },
    defaultPrice: 7700,
  },
  {
    id: 5, name: 'Silla Royal Cristal', order: 5, pax: 1, cmb: 0.04,
    productCategory: { id: 1, name: 'Sillas' },
    productCharacteristics: [{ id: 1, name: 'Almohadón Blanco', description: '' }, { id: 2, name: 'Almohadón Negro', description: '' }],
    picture: '/images/products/silla-royal-cristal.png',
    smallPicture: '/images/products/silla-royal-cristal.png',
    thumbPicture: '/images/products/silla-royal-cristal.png',
    stock: { value: 23, stockConditions: [{ name: 'Buen estado', value: 23 }] },
    tag: { id: 1, name: 'Premium' },
    defaultPrice: 8500,
  },
  {
    id: 6, name: 'Silla Oval Gold Rose', order: 6, pax: 1, cmb: 0.04,
    productCategory: { id: 1, name: 'Sillas' },
    productCharacteristics: [{ id: 1, name: 'Almohadón Blanco', description: '' }],
    picture: '/images/products/silla-oval-gold.png',
    smallPicture: '/images/products/silla-oval-gold.png',
    thumbPicture: '/images/products/silla-oval-gold.png',
    stock: { value: 200, stockConditions: [{ name: 'Buen estado', value: 200 }] },
    tag: null,
    defaultPrice: 9000,
  },
  {
    id: 7, name: 'Silla Oval Silver', order: 7, pax: 1, cmb: 0.04,
    productCategory: { id: 1, name: 'Sillas' },
    productCharacteristics: [{ id: 1, name: 'Almohadón Blanco', description: '' }],
    picture: '/images/products/silla-oval-silver.png',
    smallPicture: '/images/products/silla-oval-silver.png',
    thumbPicture: '/images/products/silla-oval-silver.png',
    stock: { value: 200, stockConditions: [{ name: 'Buen estado', value: 200 }] },
    tag: { id: 2, name: 'Nuevo' },
    defaultPrice: 9000,
  },
  {
    id: 8, name: 'Silla Crossback Madera', order: 8, pax: 1, cmb: 0.04,
    productCategory: { id: 1, name: 'Sillas' },
    productCharacteristics: [{ id: 1, name: 'Almohadón Blanco', description: '' }, { id: 2, name: 'Almohadón Negro', description: '' }],
    picture: '/images/products/silla-crossback.png',
    smallPicture: '/images/products/silla-crossback.png',
    thumbPicture: '/images/products/silla-crossback.png',
    stock: { value: 250, stockConditions: [{ name: 'Buen estado', value: 250 }] },
    tag: { id: 4, name: 'Rústico' },
    defaultPrice: 6500,
  },
  {
    id: 9, name: 'Mesa Redonda 1.80m', order: 9, pax: 10, cmb: 0.25,
    productCategory: { id: 2, name: 'Mesas' },
    productCharacteristics: [],
    picture: '/images/products/mesa-redonda.png',
    smallPicture: '/images/products/mesa-redonda.png',
    thumbPicture: '/images/products/mesa-redonda.png',
    stock: { value: 50, stockConditions: [{ name: 'Buen estado', value: 50 }] },
    tag: null,
    defaultPrice: 45000,
  },
  {
    id: 10, name: 'Mesa Rectangular 2.40m', order: 10, pax: 12, cmb: 0.40,
    productCategory: { id: 2, name: 'Mesas' },
    productCharacteristics: [],
    picture: '/images/products/mesa-rectangular.png',
    smallPicture: '/images/products/mesa-rectangular.png',
    thumbPicture: '/images/products/mesa-rectangular.png',
    stock: { value: 30, stockConditions: [{ name: 'Buen estado', value: 30 }] },
    tag: { id: 1, name: 'Premium' },
    defaultPrice: 63000,
  },
]

const HORARIOS_DATA = [
  { label: 'Entregas:', text: <>de <strong>lunes a sábado</strong> de <strong>8 a 16 hs</strong></> },
  { label: 'Retiro en depósito:', text: <>de <strong>lunes a viernes</strong> de <strong>9 a 13 hs</strong>, <strong>sábados</strong> previa coordinación</> },
  { label: 'Fuera de horario:', text: <>retiros, armados o desarmados en <strong>madrugada, domingo o feriado</strong> se cotizan aparte</> },
]

const IVA_RATE = 0.21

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

const ORDERS_DB = {
  46: {
    order: {
      id: 46,
      totalRatio: 1,
      canBeEdited: true,
      calculateIva: true,
      priceModifierPercent: 0,
      status: 'evento_confirmado',
      totalPrice: 126000,
      startDate: '2026-02-09T00:00:00',
      endDate: '2026-02-09T00:00:00',
      notes: '',
      company: { id: 1, tradeName: 'ZISHA RENTAL' },
      event: {
        id: 1,
        name: 'cristian prueba',
        description: '',
        deliveryMethod: 'retiro_deposito',
        shippingCost: 0,
        city: 'rosario',
      },
      orderLines: [
        {
          id: 1,
          unitPrice: 63000,
          quantity: 2,
          productName: 'Meson tiffany negro',
          totalOrderLinePrice: 126000,
          comments: '',
          productCharacteristic: null,
          tag: { id: 1, name: 'Premium' },
          product: { id: 5, name: 'Meson tiffany negro' },
          stockLine: { id: 1, value: 2, stockError: 'Sin stock disponible' },
        },
      ],
      shipments: [],
      payments: [],
    },
    stockErrors: [
      { detail: 'Sin stock disponible', message: 'Meson tiffany negro', status: 'warning' },
    ],
  },
  47: {
    order: {
      id: 47,
      totalRatio: 1,
      canBeEdited: false,
      calculateIva: false,
      priceModifierPercent: 0,
      status: 'pre_reserva',
      totalPrice: 105100,
      startDate: '2026-02-09T00:00:00',
      endDate: '2026-02-09T00:00:00',
      notes: '',
      company: { id: 1, tradeName: 'ZISHA RENTAL' },
      event: {
        id: 2,
        name: 'cristian prueba',
        description: '',
        deliveryMethod: 'retiro_deposito',
        shippingCost: 0,
        city: 'rosario',
      },
      orderLines: [
        {
          id: 2,
          unitPrice: 7700,
          quantity: 2,
          productName: 'Silla Versace',
          totalOrderLinePrice: 15400,
          comments: '',
          productCharacteristic: null,
          tag: { id: 3, name: 'Clásico' },
          product: { id: 1, name: 'Silla Versace' },
          stockLine: { id: 2, value: 2, stockError: null },
        },
        {
          id: 3,
          unitPrice: 6500,
          quantity: 1,
          productName: 'Silla Thonet Madera',
          totalOrderLinePrice: 6500,
          comments: '',
          productCharacteristic: null,
          tag: null,
          product: { id: 2, name: 'Silla Thonet Madera' },
          stockLine: { id: 3, value: 1, stockError: null },
        },
        {
          id: 4,
          unitPrice: 4000,
          quantity: 3,
          productName: 'Silla Tijera',
          totalOrderLinePrice: 12000,
          comments: '',
          productCharacteristic: null,
          tag: { id: 2, name: 'Nuevo' },
          product: { id: 3, name: 'Silla Tijera' },
          stockLine: { id: 4, value: 3, stockError: null },
        },
        {
          id: 5,
          unitPrice: 17800,
          quantity: 4,
          productName: 'Silla velvet negra',
          totalOrderLinePrice: 71200,
          comments: '',
          productCharacteristic: null,
          tag: null,
          product: { id: 4, name: 'Silla velvet negra' },
          stockLine: { id: 5, value: 4, stockError: null },
        },
      ],
      shipments: [],
      payments: [],
    },
    stockErrors: [],
  },
  48: {
    order: {
      id: 48,
      totalRatio: 1,
      canBeEdited: true,
      calculateIva: true,
      priceModifierPercent: 10,
      status: 'borrador',
      totalPrice: 245000,
      startDate: '2026-03-15T00:00:00',
      endDate: '2026-03-16T00:00:00',
      notes: '',
      company: { id: 3, tradeName: 'Eventos del Sol' },
      event: {
        id: 3,
        name: 'Club Náutico',
        description: 'Evento corporativo',
        deliveryMethod: 'envio',
        shippingCost: 2500,
        city: 'Buenos Aires',
      },
      orderLines: [
        {
          id: 6,
          unitPrice: 150000,
          quantity: 1,
          productName: 'Carpa 10x10',
          totalOrderLinePrice: 150000,
          comments: '',
          productCharacteristic: null,
          tag: null,
          product: { id: 6, name: 'Carpa 10x10' },
          stockLine: { id: 6, value: 1, stockError: null },
        },
        {
          id: 7,
          unitPrice: 19000,
          quantity: 5,
          productName: 'Iluminación LED',
          totalOrderLinePrice: 95000,
          comments: '',
          productCharacteristic: null,
          tag: { id: 2, name: 'Nuevo' },
          product: { id: 7, name: 'Iluminación LED' },
          stockLine: { id: 7, value: 5, stockError: null },
        },
      ],
      shipments: [
        {
          id: 1,
          origin: { id: 1, deliveryLocation: { id: 1, address: 'Depósito central', city: 'Rosario', state: 'Santa Fe', country: 'Argentina', postalCode: '2000' } },
          destination: { id: 2, deliveryLocation: { id: 2, address: 'Club Náutico, Av. Costanera 1234', city: 'Buenos Aires', state: 'Buenos Aires', country: 'Argentina', postalCode: '1425' } },
        },
      ],
      payments: [
        { id: 2, amount: 100000, createdAt: '2026-01-15T10:00:00', paymentMethod: 'Transferencia', notes: 'Anticipo 40%', attachment: null },
      ],
    },
    stockErrors: [],
  },
}

// ---- Helpers ----

function getActivePriceList(date) {
  if (!date) return null
  return PRICE_LISTS.find((pl) => date >= pl.startDate && date <= pl.endDate) || null
}

function getProductPrice(productId, activePriceList) {
  if (!activePriceList) return null
  const item = activePriceList.priceListItems?.find((i) => i.product.id === productId)
  return item?.price?.value ?? null
}

function formatShortDate(dateStr) {
  if (!dateStr) return ''
  const [, m, d] = dateStr.split('-')
  return `${d}/${m}`
}

// ---- Validation ----

function validateOrder({ company, locality, place, startDate, orderLines, paymentMethod, isAdmin }) {
  const issues = []

  if (!company) {
    issues.push({ field: 'Empresa', type: 'warning', message: 'No se seleccionó una empresa' })
  }
  if (!locality?.trim()) {
    issues.push({ field: 'Localidad', type: 'warning', message: 'La localidad está vacía' })
  }
  if (!place?.trim()) {
    issues.push({ field: 'Lugar', type: 'warning', message: 'El lugar está vacío' })
  }
  if (!startDate) {
    issues.push({ field: 'Fecha', type: 'warning', message: 'No se seleccionó una fecha' })
  }
  if (orderLines.length === 0) {
    issues.push({ field: 'Productos', type: 'error', message: 'No hay productos en el pedido' })
  }
  if (isAdmin && !paymentMethod) {
    issues.push({ field: 'Método de pago', type: 'warning', message: 'No se seleccionó un método de pago' })
  }

  return issues
}

// ---- Sub-components ----

function StockWarning({ stockError }) {
  if (!stockError) return null
  return (
    <div className="order-detail__stock-warning">
      <AlertCircle size={16} />
      <span>{stockError}</span>
    </div>
  )
}

function AvailabilityButton({ onClick }) {
  return (
    <button type="button" className="order-detail__availability-btn" onClick={onClick}>
      <CalendarSearch size={16} />
      Ver disponibilidad
    </button>
  )
}

function HorariosBox() {
  return (
    <Alert variant="neutral" icon={Clock} className="order-detail__horarios">
      <strong>Horarios</strong>
      <div className="order-detail__horarios-list">
        {HORARIOS_DATA.map((item, i) => (
          <p key={i}><strong>{item.label}</strong> {item.text}</p>
        ))}
      </div>
    </Alert>
  )
}

function OrderTotals({ totalPrice, shippingCost, calculateIva }) {
  const ivaAmount = calculateIva ? totalPrice * IVA_RATE : 0

  return (
    <DataRow.Group className="order-detail__totals">
      <DataRow label="Total:" value={formatPrice(totalPrice)} />
      <DataRow label="Envío:" value={formatPrice(shippingCost)} />
      {calculateIva && (
        <DataRow label="Iva:" value={formatPrice(ivaAmount)} />
      )}
    </DataRow.Group>
  )
}

function PriceListBanner({ startDate }) {
  const activePriceList = getActivePriceList(startDate)

  if (!startDate) return null

  if (!activePriceList) {
    return (
      <Alert variant="warning">No hay lista de precios vigente para esta fecha</Alert>
    )
  }

  return (
    <Alert variant="info" icon={ClipboardList}>
      Lista de precios vigente: <strong>{activePriceList.name}</strong> ({formatShortDate(activePriceList.startDate)} - {formatShortDate(activePriceList.endDate)})
    </Alert>
  )
}

function AvailabilityModal({ isOpen, onClose, productName }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} size="md">
      <Modal.Header>
        <Modal.Title>Disponibilidad - {productName}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <p>Consulta de disponibilidad para el producto seleccionado.</p>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="outlined" color="secondary" onClick={onClose}>
          Cerrar
        </Button>
      </Modal.Footer>
    </Modal>
  )
}

function ValidationChecklist({ issues }) {
  return (
    <div className="order-detail__validation-list">
      {issues.map((issue) => (
        <div key={issue.field} className={`order-detail__validation-item order-detail__validation-item--${issue.type}`}>
          {issue.type === 'error' ? (
            <CircleAlert size={18} className="order-detail__validation-icon order-detail__validation-icon--error" />
          ) : (
            <AlertTriangle size={18} className="order-detail__validation-icon order-detail__validation-icon--warning" />
          )}
          <div className="order-detail__validation-text">
            <strong>{issue.field}:</strong> {issue.message}
          </div>
        </div>
      ))}
    </div>
  )
}

const PRODUCT_CATEGORIES = [...new Map(
  PRODUCT_CATALOG.map((p) => [p.productCategory.id, { value: String(p.productCategory.id), label: p.productCategory.name }])
).values()]

function AddProductModal({ isOpen, onClose, orderLines, setOrderLines, activePriceList }) {
  const { filters, setFilter, clearFilters } = useListFilters({ searchTerm: '', selectedCategory: '' })
  const { searchTerm, selectedCategory } = filters
  // Local state for characteristic selections before a line exists
  const [charSelections, setCharSelections] = useState({})

  const filteredProducts = PRODUCT_CATALOG.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = !selectedCategory || String(p.productCategory.id) === selectedCategory
    return matchesSearch && matchesCategory
  })

  // Find the existing order line for a given product id
  const findLine = (productId) =>
    orderLines.find((l) => l.product?.id === productId)

  // Get the selected characteristic for a product (from line or local state)
  const getSelectedCharId = (productId) => {
    const line = findLine(productId)
    if (line?.productCharacteristic) return String(line.productCharacteristic.id)
    return charSelections[productId] || ''
  }

  // Get the price for a product (from price list or default)
  const getProductUnitPrice = (product) => {
    const priceListPrice = getProductPrice(product.id, activePriceList)
    return priceListPrice ?? product.defaultPrice
  }

  const handleQuantityChange = (productId, value) => {
    const qty = Math.max(0, Number(value) || 0)
    const existing = findLine(productId)

    if (qty === 0 && existing) {
      // Remove line
      setOrderLines((prev) => prev.filter((l) => l.product?.id !== productId))
      return
    }

    if (existing) {
      // Update existing line
      setOrderLines((prev) =>
        prev.map((l) =>
          l.product?.id === productId
            ? { ...l, quantity: qty, totalOrderLinePrice: qty * l.unitPrice }
            : l
        )
      )
    } else if (qty > 0) {
      // Add new line — resolve characteristic from local selection or single-char auto-assign
      const product = PRODUCT_CATALOG.find((p) => p.id === productId)
      const unitPrice = getProductUnitPrice(product)
      const localCharId = charSelections[productId]
      const singleChar = product.productCharacteristics?.length === 1
        ? product.productCharacteristics[0]
        : null
      const resolvedChar = localCharId
        ? product.productCharacteristics.find((c) => c.id === Number(localCharId))
        : singleChar
      setOrderLines((prev) => [
        ...prev,
        {
          id: Date.now(),
          unitPrice,
          quantity: qty,
          productName: product.name,
          totalOrderLinePrice: qty * unitPrice,
          comments: '',
          productCharacteristic: resolvedChar ? { id: resolvedChar.id, name: resolvedChar.name } : null,
          tag: product.tag || null,
          product: { id: product.id, name: product.name },
          stockLine: null,
        },
      ])
    }
  }

  const handleCharacteristicChange = (productId, characteristicId) => {
    const product = PRODUCT_CATALOG.find((p) => p.id === productId)
    const characteristic = characteristicId
      ? product.productCharacteristics.find((c) => c.id === Number(characteristicId))
      : null

    // Always persist in local state
    setCharSelections((prev) => ({ ...prev, [productId]: characteristicId }))

    // Also update existing line if present
    const existing = findLine(productId)
    if (existing) {
      setOrderLines((prev) =>
        prev.map((l) =>
          l.product?.id === productId
            ? { ...l, productCharacteristic: characteristic ? { id: characteristic.id, name: characteristic.name } : null }
            : l
        )
      )
    }
  }

  const handleClose = () => {
    clearFilters()
    setCharSelections({})
    onClose()
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size="xl" closeOnOverlay={false}>
      <Modal.Header>
        <Modal.Title>Agregar productos</Modal.Title>
      </Modal.Header>
      <Modal.Body className="add-product-modal__body">
        {/* Filter */}
        <div className="add-product-modal__filter">
          <label className="add-product-modal__filter-label">Filtrar por</label>
          <div className="add-product-modal__filter-row">
            <Input
              placeholder="Nombre"
              value={searchTerm}
              onChange={(e) => setFilter('searchTerm', e.target.value)}
              leftIcon={Search}
              clearable={!!searchTerm}
              onClear={() => setFilter('searchTerm', '')}
            />
            <Select
              placeholder="Todas las categorías"
              value={selectedCategory}
              onChange={(e) => setFilter('selectedCategory', e.target.value)}
              options={PRODUCT_CATEGORIES}
            />
          </div>
        </div>

        {/* Product table */}
        <div className="add-product-modal__table-wrap">
          {filteredProducts.length > 0 ? (
            <Table
              columns={[
                {
                  key: 'thumbPicture',
                  header: 'Imagen',
                  width: '80px',
                  align: 'center',
                  render: (value, row) => (
                    <img
                      src={value}
                      alt={row.name}
                      className="add-product-modal__thumb"
                    />
                  ),
                },
                {
                  key: 'name',
                  header: 'Productos',
                  minWidth: '160px',
                  render: (value, row) => (
                    <div className="add-product-modal__product-cell">
                      <a
                        href={`/productos/${row.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="add-product-modal__product-link"
                      >
                        {value}
                      </a>
                      {row.tag && <span className="add-product-modal__tag">{row.tag.name}</span>}
                    </div>
                  ),
                },
                {
                  key: 'productCharacteristics',
                  header: 'Característica',
                  width: '200px',
                  align: 'center',
                  render: (chars, row) => {
                    if (!chars || chars.length === 0) {
                      return <span className="add-product-modal__no-char">—</span>
                    }
                    if (chars.length === 1) {
                      return <span className="add-product-modal__single-char">{chars[0].name}</span>
                    }
                    const charOptions = chars.map((c) => ({
                      value: String(c.id),
                      label: c.name,
                    }))
                    return (
                      <Select
                        value={getSelectedCharId(row.id)}
                        onChange={(e) => handleCharacteristicChange(row.id, e.target.value)}
                        options={charOptions}
                        placeholder="Seleccionar..."
                      />
                    )
                  },
                },
                {
                  key: 'defaultPrice',
                  header: 'Precio',
                  width: '140px',
                  align: 'right',
                  render: (value, row) => {
                    const priceListPrice = getProductPrice(row.id, activePriceList)
                    const displayPrice = priceListPrice ?? value
                    const isFromList = priceListPrice !== null

                    return (
                      <div className="add-product-modal__price-cell">
                        <span className="add-product-modal__price">{formatPrice(displayPrice)}</span>
                        {!isFromList && (
                          <span className="add-product-modal__price-label">(Precio base)</span>
                        )}
                      </div>
                    )
                  },
                },
                {
                  key: 'id',
                  header: 'Cantidad',
                  width: '130px',
                  align: 'center',
                  render: (value) => {
                    const product = PRODUCT_CATALOG.find((p) => p.id === value)
                    const hasMultipleChars = product?.productCharacteristics?.length > 1
                    const charSelected = !!getSelectedCharId(value)
                    const isDisabled = hasMultipleChars && !charSelected
                    const line = findLine(value)
                    const qty = line?.quantity || 0
                    const isOverStock = qty > product?.stock?.value
                    return (
                      <div>
                        <div className={`add-product-modal__qty-stepper${isDisabled ? ' add-product-modal__qty-stepper--disabled' : ''}${isOverStock ? ' add-product-modal__qty-stepper--warning' : ''}`}>
                          <button
                            type="button"
                            className="add-product-modal__qty-btn"
                            onClick={() => handleQuantityChange(value, qty - 1)}
                            disabled={isDisabled || qty <= 0}
                          >
                            <Minus size={14} />
                          </button>
                          <input
                            type="number"
                            min="0"
                            value={qty}
                            onChange={(e) => handleQuantityChange(value, e.target.value)}
                            className="add-product-modal__qty-input"
                            disabled={isDisabled}
                          />
                          <button
                            type="button"
                            className="add-product-modal__qty-btn"
                            onClick={() => handleQuantityChange(value, qty + 1)}
                            disabled={isDisabled}
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                        {isOverStock && <span className="add-product-modal__stock-hint">Stock: {formatNumber(product.stock.value)}</span>}
                      </div>
                    )
                  },
                },
              ]}
              data={filteredProducts}
              keyField="id"
              tableClassName="add-product-modal__table"
            />
          ) : (
            <div className="add-product-modal__empty">
              <PackageSearch size={32} />
              <span>No se encontraron productos</span>
            </div>
          )}
        </div>
      </Modal.Body>
      <Modal.Footer align="right">
        <Button variant="filled" color="primary" icon={Check} onClick={handleClose}>
          Aceptar
        </Button>
      </Modal.Footer>
    </Modal>
  )
}

// ---- Main Component ----

function OrderDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAdmin } = useAuth()
  const toast = useToast()
  const quoteRef = useRef(null)

  const isCreateMode = !id
  const orderData = isCreateMode ? null : ORDERS_DB[id]
  const order = orderData?.order

  // State
  const [company, setCompany] = useState(
    isCreateMode
      ? (isAdmin ? '' : USER_COMPANY.value)
      : String(order?.company?.id || '')
  )
  const [locality, setLocality] = useState(isCreateMode ? '' : (order?.event?.city || ''))
  const [place, setPlace] = useState(isCreateMode ? '' : (order?.event?.name || ''))
  const [startDate, setStartDate] = useState(isCreateMode ? '' : (order?.startDate?.slice(0, 10) || ''))
  const [endDate, setEndDate] = useState(isCreateMode ? '' : (order?.endDate?.slice(0, 10) || ''))
  const [dateRange, setDateRange] = useState(
    isCreateMode ? false : (order?.startDate?.slice(0, 10) !== order?.endDate?.slice(0, 10))
  )
  const [deliveryMethod, setDeliveryMethod] = useState(isCreateMode ? '' : (order?.event?.deliveryMethod || ''))
  const [priceModifier, setPriceModifier] = useState(isCreateMode ? 0 : (order?.priceModifierPercent ?? 0))
  const [notes, setNotes] = useState(isCreateMode ? '' : (order?.notes || ''))
  const [orderLines, setOrderLines] = useState(isCreateMode ? [] : (order?.orderLines || []))
  const [calculateIva, setCalculateIva] = useState(isCreateMode ? false : (order?.calculateIva ?? false))
  const [shippingCost, setShippingCost] = useState(isCreateMode ? 0 : (order?.event?.shippingCost ?? 0))
  const [paymentMethod, setPaymentMethod] = useState('')
  const [availabilityProduct, setAvailabilityProduct] = useState(null)
  const [showAddProduct, setShowAddProduct] = useState(false)
  const [orderStatus, setOrderStatus] = useState(isCreateMode ? 'borrador' : (order?.status || ''))
  const [editMode, setEditMode] = useState(isCreateMode)
  const [commentModal, setCommentModal] = useState({ open: false, lineId: null, value: '' })
  const [showEmptyProductsAlert, setShowEmptyProductsAlert] = useState(false)
  const [editingPriceLineId, setEditingPriceLineId] = useState(null)
  const [manualPriceLineIds, setManualPriceLineIds] = useState(new Set())
  const [validationModal, setValidationModal] = useState({ open: false, issues: [], action: null })
  const { errors: fieldErrors, setErrors: setFieldErrors, clearError } = useFormValidation({})
  const emptyProductsWarningRef = useRef(null)

  // Auto-update prices when price list changes (date change), except for manually modified lines
  useEffect(() => {
    if (orderLines.length === 0) return
    const newPriceList = getActivePriceList(startDate)
    setOrderLines((prev) =>
      prev.map((line) => {
        if (manualPriceLineIds.has(line.id)) return line
        const product = PRODUCT_CATALOG.find((p) => p.id === line.product?.id)
        if (!product) return line
        const newPrice = getProductPrice(product.id, newPriceList) ?? product.defaultPrice
        if (newPrice === line.unitPrice) return line
        return { ...line, unitPrice: newPrice, totalOrderLinePrice: line.quantity * newPrice }
      })
    )
  }, [startDate])

  // Auto-clear empty products warning when products are added
  useEffect(() => {
    if (showEmptyProductsAlert && orderLines.length > 0) {
      setShowEmptyProductsAlert(false)
    }
    if (fieldErrors['Productos'] && orderLines.length > 0) {
      setFieldErrors((prev) => { const { Productos, ...rest } = prev; return rest })
    }
  }, [orderLines.length, showEmptyProductsAlert, fieldErrors])

  // Not found guard (detail mode only)
  if (!isCreateMode && !order) {
    return (
      <div className="order-detail">
        <BackButton to="/pedidos" />
        <Card>
          <Card.Body>
            <p>Pedido no encontrado</p>
          </Card.Body>
        </Card>
      </div>
    )
  }

  const canEdit = isCreateMode || isAdmin || order.canBeEdited

  // Active price list based on selected start date
  const activePriceList = getActivePriceList(startDate)

  // Detect if any order line has a custom (manually modified) price
  const getSystemPrice = (productId) => {
    const product = PRODUCT_CATALOG.find((p) => p.id === productId)
    if (!product) return null
    const priceListPrice = getProductPrice(productId, activePriceList)
    return priceListPrice ?? product.defaultPrice
  }

  const getStockWarning = (line) => {
    const product = PRODUCT_CATALOG.find((p) => p.id === line.product?.id)
    if (!product) return null
    if (line.quantity > product.stock.value) {
      return `Stock disponible: ${formatNumber(product.stock.value)}`
    }
    return null
  }

  const hasCustomPrices = orderLines.some((line) => manualPriceLineIds.has(line.id) && line.unitPrice !== getSystemPrice(line.product?.id))

  const handleResetPrices = () => {
    setManualPriceLineIds(new Set())
    setOrderLines((prev) =>
      prev.map((line) => {
        const systemPrice = getSystemPrice(line.product?.id)
        if (systemPrice == null) return line
        return { ...line, unitPrice: systemPrice, totalOrderLinePrice: line.quantity * systemPrice }
      })
    )
  }

  const handleEnterEditMode = () => {
    if (canEdit) setEditMode(true)
  }

  const handleSave = () => {
    // In real app: call CREATE_ORDER or UPDATE_ORDER mutation
    setEditMode(false)
    toast.success('Cambios guardados correctamente')
  }

  const runValidation = (action) => {
    const issues = validateOrder({ company, locality, place, startDate, orderLines, paymentMethod, isAdmin })
    const hasBlockers = issues.some((i) => i.type === 'error')

    if (issues.length === 0) {
      setFieldErrors({})
      if (action === 'pre_reserva') {
        setOrderStatus('pre_reserva')
        setEditMode(false)
        toast.success('Pre-reserva confirmada correctamente')
      } else if (action === 'evento_confirmado') {
        setOrderStatus('evento_confirmado')
        setEditMode(false)
        toast.success('Evento confirmado correctamente')
      }
      return
    }

    const errors = {}
    issues.forEach((i) => { errors[i.field] = i.message })
    setFieldErrors(errors)

    setValidationModal({ open: true, issues, action, hasBlockers })
  }

  const handleValidationConfirm = () => {
    const { action } = validationModal
    if (action === 'pre_reserva') {
      setOrderStatus('pre_reserva')
      setEditMode(false)
      toast.success('Pre-reserva confirmada correctamente')
    } else if (action === 'evento_confirmado') {
      setOrderStatus('evento_confirmado')
      setEditMode(false)
      toast.success('Evento confirmado correctamente')
    }
    setFieldErrors({})
    setValidationModal({ open: false, issues: [], action: null })
  }

  const handleConfirmPreReserva = () => {
    runValidation('pre_reserva')
  }

  const handleConfirmEvento = () => {
    runValidation('evento_confirmado')
  }

  const handleSaveAsDraft = () => {
    setOrderStatus('borrador')
    setEditMode(false)
    toast.success('Borrador guardado correctamente')
  }

  const handleCancelEditMode = () => {
    if (isCreateMode) {
      navigate('/pedidos')
      return
    }
    setEditMode(false)
    setCompany(String(order.company?.id || ''))
    setLocality(order.event?.city || '')
    setPlace(order.event?.name || '')
    setStartDate(order.startDate?.slice(0, 10) || '')
    setEndDate(order.endDate?.slice(0, 10) || '')
    setDateRange(order.startDate?.slice(0, 10) !== order.endDate?.slice(0, 10))
    setDeliveryMethod(order.event?.deliveryMethod || '')
    setPriceModifier(order.priceModifierPercent ?? 0)
    setNotes(order.notes || '')
    setOrderLines(order.orderLines || [])
    setCalculateIva(order.calculateIva ?? false)
    setShippingCost(order.event?.shippingCost ?? 0)
  }

  const handleRemoveLine = (lineId) => {
    setOrderLines((prev) => prev.filter((l) => l.id !== lineId))
    setManualPriceLineIds((prev) => { const next = new Set(prev); next.delete(lineId); return next })
  }

  const handleLineQuantityChange = (lineId, value) => {
    const qty = Math.max(0, Number(value) || 0)
    if (qty === 0) {
      setOrderLines((prev) => prev.filter((l) => l.id !== lineId))
      setManualPriceLineIds((prev) => { const next = new Set(prev); next.delete(lineId); return next })
      return
    }
    setOrderLines((prev) =>
      prev.map((l) =>
        l.id === lineId
          ? { ...l, quantity: qty, totalOrderLinePrice: qty * l.unitPrice }
          : l
      )
    )
  }

  const handleUnitPriceChange = (lineId, value) => {
    const price = Math.max(0, Number(value) || 0)
    setManualPriceLineIds((prev) => new Set(prev).add(lineId))
    setOrderLines((prev) =>
      prev.map((l) =>
        l.id === lineId
          ? { ...l, unitPrice: price, totalOrderLinePrice: l.quantity * price }
          : l
      )
    )
  }

  const openCommentModal = (lineId) => {
    const line = orderLines.find((l) => l.id === lineId)
    setCommentModal({ open: true, lineId, value: line?.comments || '' })
  }

  const saveComment = () => {
    setOrderLines((prev) =>
      prev.map((l) =>
        l.id === commentModal.lineId
          ? { ...l, comments: commentModal.value.trim() }
          : l
      )
    )
    setCommentModal({ open: false, lineId: null, value: '' })
  }

  const handleGenerateQuote = useCallback(async () => {
    if (!quoteRef.current) return
    try {
      const dataUrl = await toJpeg(quoteRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: '#ffffff',
        quality: 0.95,
      })
      const link = document.createElement('a')
      link.download = `presupuesto-${id || 'nuevo'}.jpg`
      link.href = dataUrl
      link.click()
    } catch (err) {
      toast.error('Error al generar la imagen del presupuesto')
    }
  }, [id])

  // Computed values
  const totalQuantity = orderLines.reduce((sum, line) => sum + line.quantity, 0)
  const linesTotalPrice = orderLines.reduce((sum, line) => sum + line.totalOrderLinePrice, 0)
  const totalPax = orderLines.reduce((sum, line) => {
    const p = PRODUCT_CATALOG.find((c) => c.id === line.product?.id)
    return sum + (p?.pax ? p.pax * line.quantity : 0)
  }, 0)
  const totalCmb = orderLines.reduce((sum, line) => {
    const p = PRODUCT_CATALOG.find((c) => c.id === line.product?.id)
    return sum + (p?.cmb ? p.cmb * line.quantity : 0)
  }, 0)
  const displayTotalPrice = isCreateMode || editMode ? linesTotalPrice : order.totalPrice
  const displayShippingCost = isCreateMode || editMode ? shippingCost : (order?.event?.shippingCost ?? 0)
  const displayCalculateIva = isCreateMode || editMode ? calculateIva : (order?.calculateIva ?? false)

  const deliveryMethodLabel = DELIVERY_METHODS.find((m) => m.value === deliveryMethod)?.label || deliveryMethod
  const companyLabel = COMPANIES.find((c) => c.value === company)?.label || order?.company?.tradeName || ''
  const clickableClass = canEdit ? ' order-detail__view-value--clickable' : ''

  const hasStockError = (lineId) => {
    if (isCreateMode) return null
    const line = order.orderLines.find((l) => l.id === lineId)
    return line?.stockLine?.stockError || null
  }

  const getColumns = () => {
    const cols = [
      {
        key: 'quantity',
        header: 'Cantidad',
        width: '130px',
        align: 'center',
        render: (value, row) => editMode ? (
          <div className="order-detail__qty-stepper">
            <button
              type="button"
              className="order-detail__qty-btn"
              onClick={() => handleLineQuantityChange(row.id, value - 1)}
              disabled={value <= 0}
            >
              <Minus size={14} />
            </button>
            <input
              type="number"
              min="0"
              value={value}
              onChange={(e) => handleLineQuantityChange(row.id, e.target.value)}
              className="order-detail__qty-input"
            />
            <button
              type="button"
              className="order-detail__qty-btn"
              onClick={() => handleLineQuantityChange(row.id, value + 1)}
            >
              <Plus size={14} />
            </button>
          </div>
        ) : (
          <span className="order-detail__quantity">{formatNumber(value)}</span>
        ),
      },
      {
        key: 'product',
        header: 'Item',
        minWidth: '200px',
        render: (value, row) => {
          const stockError = hasStockError(row.id)
          const stockWarning = getStockWarning(row)
          return (
            <div className="order-detail__item-cell">
              <a className="order-detail__item-link" href={`/productos/${value?.id}`} target="_blank" rel="noopener noreferrer">
                {row.productName}
              </a>
              {row.tag && <span className="order-detail__item-tag">{row.tag.name}</span>}
              {isAdmin && stockError && (
                <div className="order-detail__item-stock-info">
                  <StockWarning stockError={stockError} />
                  <AvailabilityButton onClick={() => setAvailabilityProduct(row.productName)} />
                </div>
              )}
              {isAdmin && !stockError && stockWarning && (
                <span className="order-detail__stock-warning-dynamic">
                  <AlertTriangle size={14} />{stockWarning}
                </span>
              )}
            </div>
          )
        },
      },
      {
        key: 'productCharacteristic',
        header: 'Características',
        width: '140px',
        align: 'center',
        render: (value) => (
          <span className="order-detail__characteristic">{value?.name || '—'}</span>
        ),
      },
      {
        key: 'pax',
        header: 'PAX',
        width: '80px',
        align: 'center',
        render: (_, row) => {
          const product = PRODUCT_CATALOG.find((p) => p.id === row.product?.id)
          if (!product?.pax) return <span className="order-detail__characteristic">--</span>
          return <span className="order-detail__price">{formatNumber(product.pax * row.quantity)}</span>
        },
      },
      {
        key: 'cmb',
        header: 'CBM',
        width: '80px',
        align: 'center',
        render: (_, row) => {
          const product = PRODUCT_CATALOG.find((p) => p.id === row.product?.id)
          if (!product?.cmb) return <span className="order-detail__characteristic">--</span>
          return <span className="order-detail__price">{(product.cmb * row.quantity).toFixed(2)}</span>
        },
      },
      {
        key: 'comments',
        header: 'Comentarios',
        width: '140px',
        align: 'center',
        render: (value, row) => (
          <button
            type="button"
            className={`order-detail__comment-btn${value ? ' order-detail__comment-btn--has-comment' : ''}`}
            onClick={(e) => { e.stopPropagation(); openCommentModal(row.id) }}
            title={value || 'Agregar comentario'}
          >
            <MessageSquare size={16} />
            {value ? <span className="order-detail__comment-preview">{value}</span> : <span className="order-detail__comment-placeholder">Agregar</span>}
          </button>
        ),
      },
      {
        key: 'unitPrice',
        header: 'Precio unitario',
        width: '140px',
        align: 'right',
        render: (value, row) => editingPriceLineId === row.id ? (
          <div className="order-detail__price-edit">
            <span className="order-detail__price-edit-prefix">$</span>
            <input
              type="number"
              min="0"
              value={value}
              onChange={(e) => handleUnitPriceChange(row.id, e.target.value)}
              onBlur={() => setEditingPriceLineId(null)}
              onKeyDown={(e) => { if (e.key === 'Enter') setEditingPriceLineId(null) }}
              className="order-detail__price-edit-input"
              autoFocus
            />
          </div>
        ) : (() => {
          const systemPrice = getSystemPrice(row.product?.id)
          const isCustom = manualPriceLineIds.has(row.id) && systemPrice != null && value !== systemPrice
          return (
            <div className="order-detail__price-wrapper">
              {isAdmin && isCustom && (
                <span className="order-detail__price-original">{formatPrice(systemPrice)}</span>
              )}
              <span
                className={`order-detail__price${editMode && isAdmin ? ' order-detail__price--editable' : ''}${isAdmin && isCustom ? ' order-detail__price--custom' : ''}`}
                onClick={editMode && isAdmin ? () => setEditingPriceLineId(row.id) : undefined}
              >
                {formatPrice(value)}
              </span>
            </div>
          )
        })(),
      },
      {
        key: 'totalOrderLinePrice',
        header: 'Precio total',
        width: '140px',
        align: 'right',
        render: (value) => (
          <span className="order-detail__price">{formatPrice(value)}</span>
        ),
      },
    ]

    if (editMode) {
      cols.push({
        key: 'id',
        header: '',
        width: '50px',
        align: 'center',
        render: (value) => (
          <button
            type="button"
            className="order-detail__remove-btn"
            onClick={(e) => { e.stopPropagation(); handleRemoveLine(value) }}
          >
            <Trash2 size={16} />
          </button>
        ),
      })
    }

    return cols
  }

  // Collapsible section summaries
  const generalSummary = [
    companyLabel,
    locality,
    place,
    startDate ? formatDate(startDate) : '',
    deliveryMethodLabel,
  ].filter(Boolean).join(' | ')

  const productsSummary = orderLines.length > 0
    ? `${orderLines.length} producto${orderLines.length !== 1 ? 's' : ''} | Total: ${formatPrice(displayTotalPrice)}`
    : 'Sin productos'

  const notesSummary = notes ? notes.split('\n')[0].slice(0, 80) : 'Sin notas'

  // Quote data for the OrderQuoteImage component
  const quoteData = {
    orderId: id || 'NUEVO',
    company: companyLabel,
    locality,
    place,
    startDate,
    endDate: dateRange ? endDate : startDate,
    deliveryMethod: deliveryMethodLabel,
    orderLines,
    totalPrice: displayTotalPrice,
    shippingCost: displayShippingCost,
    calculateIva: displayCalculateIva,
    ivaAmount: displayCalculateIva ? displayTotalPrice * IVA_RATE : 0,
  }

  return (
    <div className={`order-detail${editMode ? ' order-detail--has-actions' : ''}`}>
      {/* Status progress - flush with header */}
      <StatusProgress status={orderStatus} cancelled={orderStatus === 'cancelado'} />

      {/* Back + Quote button */}
      <div className="order-detail__top-row">
        <BackButton to="/pedidos" />
        <div className="order-detail__top-right">
          <AdminOnly>
            {orderLines.length > 0 && (
              <Tooltip text="Generar presupuesto" position="bottom">
                <Button
                  variant="outlined"
                  color="neutral"
                  size="sm"
                  icon={FileImage}
                  onClick={handleGenerateQuote}
                >
                  Presupuesto
                </Button>
              </Tooltip>
            )}
          </AdminOnly>
        </div>
      </div>

      {/* User warning when order cannot be edited (detail mode only) */}
      {!isCreateMode && (
        <UserOnly>
          {!order.canBeEdited && (
            <Alert variant="warning">
              Esta orden no puede ser editada porque quedan menos de 5 días para el evento. Comuníquese con un administrador si necesita realizar modificaciones.
            </Alert>
          )}
        </UserOnly>
      )}

      {/* Main form card */}
      <Card padding={false}>
        <Card.Body className="order-detail__body">
          {/* Header: Action Buttons (hidden in create mode) */}
          {!(editMode && isCreateMode) && (
            <div className="order-detail__header">
              <div className="order-detail__header-actions">
                {editMode ? (
                  <>
                    <Button variant="outlined" color="secondary" onClick={handleCancelEditMode}>
                      Cancelar
                    </Button>
                    <Button variant="filled" color="primary" icon={Save} onClick={handleSave}>
                      Guardar
                    </Button>
                  </>
                ) : (
                  <>
                    {canEdit && (
                      <Button variant="filled" color="primary" icon={Pencil} onClick={handleEnterEditMode}>
                        Editar
                      </Button>
                    )}
                    {orderStatus === 'borrador' && (
                      <Button variant="outlined" color="primary" icon={CheckCircle} onClick={handleConfirmPreReserva}>
                        Confirmar pre-reserva
                      </Button>
                    )}
                    {orderStatus === 'pre_reserva' && (
                      <Button variant="filled" color="primary" icon={CheckCircle} onClick={handleConfirmEvento}>
                        Confirmar evento
                      </Button>
                    )}
                  </>
                )}
              </div>
            </div>
          )}

          {/* Section 1: Datos generales */}
          <CollapsibleSection
            title="Datos generales"
            summary={generalSummary}
            defaultExpanded={isCreateMode || editMode}
          >
            {/* Company */}
            <div className="order-detail__company-field">
              <label className="order-detail__label">Empresa</label>
              {editMode ? (
                <AdminOnly
                  fallback={
                    <div className="order-detail__view-value">
                      {isCreateMode ? USER_COMPANY.label : companyLabel}
                    </div>
                  }
                >
                  <Select
                    value={company}
                    onChange={(e) => { setCompany(e.target.value); clearError('Empresa') }}
                    options={COMPANIES}
                    placeholder="Seleccionar empresa"
                    error={fieldErrors['Empresa']}
                  />
                </AdminOnly>
              ) : (
                <div
                  className={`order-detail__view-value${clickableClass}`}
                  onClick={canEdit ? handleEnterEditMode : undefined}
                >
                  {companyLabel}
                </div>
              )}
            </div>

            {/* Location row */}
            <div className="order-detail__row">
              <div className="order-detail__field order-detail__field--half">
                <label className="order-detail__label">Localidad</label>
                {editMode ? (
                  <Input
                    value={locality}
                    onChange={(e) => { setLocality(e.target.value); clearError('Localidad') }}
                    placeholder="Localidad"
                    error={fieldErrors['Localidad']}
                  />
                ) : (
                  <div
                    className={`order-detail__view-value${clickableClass}`}
                    onClick={canEdit ? handleEnterEditMode : undefined}
                  >
                    {locality || <span className="order-detail__view-value--empty">Sin localidad</span>}
                  </div>
                )}
              </div>
              <div className="order-detail__field order-detail__field--half">
                <label className="order-detail__label">Lugar</label>
                {editMode ? (
                  <Input
                    value={place}
                    onChange={(e) => { setPlace(e.target.value); clearError('Lugar') }}
                    placeholder="Lugar del evento"
                    error={fieldErrors['Lugar']}
                  />
                ) : (
                  <div
                    className={`order-detail__view-value${clickableClass}`}
                    onClick={canEdit ? handleEnterEditMode : undefined}
                  >
                    {place || <span className="order-detail__view-value--empty">Sin lugar</span>}
                  </div>
                )}
              </div>
            </div>

            {/* Date */}
            {editMode ? (
              <>
                <div className="order-detail__row">
                  <div className="order-detail__field order-detail__field--date">
                    <label className="order-detail__label">{dateRange ? 'Desde' : 'Fecha'}</label>
                    <div className="order-detail__date-row">
                      <Datepicker
                        value={startDate}
                        onChange={(e) => { setStartDate(e.target.value); clearError('Fecha') }}
                        max={dateRange ? endDate || undefined : undefined}
                        name="startDate"
                        error={fieldErrors['Fecha']}
                      />
                      {!dateRange && (
                        <Button
                          variant="outlined"
                          color="neutral"
                          icon={CalendarSearch}
                          onClick={() => setDateRange(true)}
                        >
                          Rango de fechas
                        </Button>
                      )}
                    </div>
                  </div>
                  {dateRange && (
                    <div className="order-detail__field order-detail__field--date">
                      <label className="order-detail__label">Hasta</label>
                      <div className="order-detail__date-row">
                        <Datepicker
                          value={endDate}
                          onChange={(e) => setEndDate(e.target.value)}
                          min={startDate || undefined}
                          name="endDate"
                        />
                        <Button
                          variant="outlined"
                          color="primary"
                          icon={X}
                          onClick={() => setDateRange(false)}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="order-detail__row">
                <div className="order-detail__field order-detail__field--date">
                  <label className="order-detail__label">Fecha</label>
                  <div
                    className={`order-detail__view-value${clickableClass}`}
                    onClick={canEdit ? handleEnterEditMode : undefined}
                  >
                    {formatDate(startDate)}
                  </div>
                </div>
                {startDate !== endDate && endDate && (
                  <div className="order-detail__field order-detail__field--date">
                    <label className="order-detail__label">Hasta</label>
                    <div
                      className={`order-detail__view-value${clickableClass}`}
                      onClick={canEdit ? handleEnterEditMode : undefined}
                    >
                      {formatDate(endDate)}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Delivery method + Shipping cost */}
            <div className="order-detail__row">
              <div className="order-detail__field order-detail__field--delivery">
                <label className="order-detail__label">Modalidad de entrega</label>
                {editMode ? (
                  <Select
                    value={deliveryMethod}
                    onChange={(e) => setDeliveryMethod(e.target.value)}
                    options={DELIVERY_METHODS}
                    placeholder="Seleccionar modalidad"
                  />
                ) : (
                  <div
                    className={`order-detail__view-value${clickableClass}`}
                    onClick={canEdit ? handleEnterEditMode : undefined}
                  >
                    {deliveryMethodLabel}
                  </div>
                )}
              </div>
              {deliveryMethod === 'envio' && (
                <AdminOnly
                  fallback={
                    <div className="order-detail__field order-detail__field--delivery order-detail__field--self-end">
                      <Alert variant="info" icon={AlertCircle}>
                        Costo de envío pendiente de cálculo
                      </Alert>
                    </div>
                  }
                >
                  {editMode ? (
                    <div className="order-detail__field order-detail__field--delivery">
                      <label className="order-detail__label">Costo de envío</label>
                      <div className="order-detail__price-edit">
                        <span className="order-detail__price-edit-prefix">$</span>
                        <input
                          type="text"
                          inputMode="numeric"
                          className="order-detail__price-edit-input"
                          value={formatNumber(shippingCost)}
                          onChange={(e) => {
                            const raw = e.target.value.replace(/\D/g, '')
                            setShippingCost(Number(raw) || 0)
                          }}
                          onFocus={(e) => e.target.select()}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="order-detail__field order-detail__field--delivery">
                      <label className="order-detail__label">Costo de envío</label>
                      <div
                        className={`order-detail__view-value${clickableClass}`}
                        onClick={canEdit ? handleEnterEditMode : undefined}
                      >
                        {formatPrice(shippingCost)}
                      </div>
                    </div>
                  )}
                </AdminOnly>
              )}
            </div>
          </CollapsibleSection>

          {/* Section 2: Productos y costos */}
          <CollapsibleSection
            title="Productos y costos"
            summary={productsSummary}
            defaultExpanded={isCreateMode || editMode}
          >
            <PriceListBanner startDate={startDate} />

            {isAdmin && hasCustomPrices && (
              <Alert variant="warning" className="order-detail__custom-prices-alert">
                <div className="order-detail__custom-prices-text">
                  <span><strong>Este pedido tiene precios personalizados.</strong></span>
                  <span>Para que estos cambios impacten en la base de datos se deben guardar los cambios de la orden.</span>
                </div>
                <Button variant="outlined" color="secondary" size="sm" icon={RotateCcw} onClick={handleResetPrices}>
                  Recuperar precios por sistema
                </Button>
              </Alert>
            )}

            {/* Empty products warning banner */}
            {(showEmptyProductsAlert || fieldErrors['Productos']) && orderLines.length === 0 && (
              <div ref={emptyProductsWarningRef}>
                <Alert variant="error">
                  Debes agregar al menos un producto antes de confirmar la pre-reserva.
                </Alert>
              </div>
            )}

            {/* Order lines table */}
            {editMode && (
              <div className="order-detail__table-header">
                <h3 className="order-detail__section-title">PRODUCTOS</h3>
                <Button
                  variant="filled"
                  color="secondary"
                  size="sm"
                  icon={Plus}
                  onClick={() => setShowAddProduct(true)}
                >
                  Agregar producto
                </Button>
              </div>
            )}
            <div className="order-detail__table-section">
              {orderLines.length > 0 ? (
                <Table
                    columns={getColumns()}
                    data={orderLines}
                    keyField="id"
                    tableClassName="order-detail__table"
                    footerRow={{
                      quantity: <strong>{formatNumber(totalQuantity)}</strong>,
                      product: <strong>Total</strong>,
                      productCharacteristic: '',
                      pax: totalPax > 0 ? formatNumber(totalPax) : '',
                      cmb: totalCmb > 0 ? totalCmb.toFixed(2) : '',
                      comments: '',
                      unitPrice: '',
                      totalOrderLinePrice: <strong>{formatPrice(linesTotalPrice)}</strong>,
                      id: '',
                    }}
                  />
              ) : (
                <EmptyState
                  icon={PackageSearch}
                  title="Sin productos"
                  description={editMode ? 'Agrega productos al pedido para comenzar' : 'Este pedido no tiene productos'}
                  onAction={editMode ? () => setShowAddProduct(true) : undefined}
                  actionLabel="Agregar producto"
                />
              )}
            </div>

            {/* Modifiers: Payment + Price modifier + IVA (admin only) */}
            <AdminOnly>
              <div className="order-detail__modifiers">
                <div className="order-detail__modifiers-item">
                  <label className="order-detail__modifiers-label">Método de pago</label>
                  {editMode ? (
                    <Select
                      value={paymentMethod}
                      onChange={(e) => { setPaymentMethod(e.target.value); clearError('Método de pago') }}
                      options={PAYMENT_METHODS}
                      placeholder="Seleccionar"
                      error={fieldErrors['Método de pago']}
                    />
                  ) : (
                    <span className="order-detail__modifiers-value">
                      {PAYMENT_METHODS.find((m) => m.value === paymentMethod)?.label || '—'}
                    </span>
                  )}
                </div>
                <div className="order-detail__modifiers-divider" />
                <div className="order-detail__modifiers-item">
                  <label className="order-detail__modifiers-label">Modificador precio</label>
                  {editMode ? (
                    <div className="order-detail__percent-input">
                      <input
                        type="number"
                        value={priceModifier}
                        onChange={(e) => setPriceModifier(Number(e.target.value))}
                        onFocus={(e) => e.target.select()}
                        className="order-detail__percent-input-field"
                      />
                      <span className="order-detail__percent-input-suffix">%</span>
                    </div>
                  ) : (
                    <span className="order-detail__modifiers-value">{priceModifier}%</span>
                  )}
                </div>
                <div className="order-detail__modifiers-divider" />
                <div className="order-detail__modifiers-item">
                  <label className="order-detail__modifiers-label">Calcular IVA</label>
                  {editMode ? (
                    <label className="order-detail__switch">
                      <input
                        type="checkbox"
                        checked={calculateIva}
                        onChange={(e) => setCalculateIva(e.target.checked)}
                        className="order-detail__switch-input"
                      />
                      <span className="order-detail__switch-slider" />
                      <span className="order-detail__switch-text">{calculateIva ? 'Sí' : 'No'}</span>
                    </label>
                  ) : (
                    <span className="order-detail__modifiers-value">{calculateIva ? 'Sí' : 'No'}</span>
                  )}
                </div>
              </div>
            </AdminOnly>

            {/* IVA disclaimer */}
            <p className="order-detail__iva-note">
              *En caso de solicitar factura se deberá contemplar el IVA.
            </p>

            {/* Totals */}
            <OrderTotals
              totalPrice={displayTotalPrice}
              shippingCost={displayShippingCost}
              calculateIva={displayCalculateIva}
            />
          </CollapsibleSection>

          {/* Horarios + Notas side by side */}
          <div className="order-detail__bottom-row">
            <HorariosBox />
            <div className="order-detail__notes-section">
              <label className="order-detail__label">Notas de la orden</label>
              {editMode ? (
                <textarea
                  className="order-detail__notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Agrega notas a la orden"
                  rows={3}
                />
              ) : (
                <div
                  className={`order-detail__view-value${clickableClass}${!notes ? ' order-detail__view-value--empty' : ''}`}
                  onClick={canEdit ? handleEnterEditMode : undefined}
                >
                  {notes || 'Sin notas'}
                </div>
              )}
            </div>
          </div>

        </Card.Body>
      </Card>

      {/* Fixed bottom action bar */}
      {editMode && (
        <div className="order-detail__actions">
          {isCreateMode ? (
            <Button variant="outlined" color="secondary" onClick={() => navigate('/pedidos')}>
              Cancelar orden
            </Button>
          ) : (
            <Button variant="outlined" color="error" icon={X}>
              Cancelar orden
            </Button>
          )}
          <div className="order-detail__actions-right">
            <Button variant="outlined" color="primary" icon={Save} onClick={handleSaveAsDraft}>
              Guardar como borrador
            </Button>
            {orderStatus === 'borrador' && (
              <Button variant="filled" color="primary" icon={CheckCircle} onClick={handleConfirmPreReserva}>
                Confirmar pre-reserva
              </Button>
            )}
            {orderStatus === 'pre_reserva' && (
              <Button variant="filled" color="primary" icon={CheckCircle} onClick={handleConfirmEvento}>
                Confirmar evento
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Add product modal */}
      <AddProductModal
        isOpen={showAddProduct}
        onClose={() => setShowAddProduct(false)}
        orderLines={orderLines}
        setOrderLines={setOrderLines}
        activePriceList={activePriceList}
      />

      {/* Availability modal */}
      <AvailabilityModal
        isOpen={!!availabilityProduct}
        onClose={() => setAvailabilityProduct(null)}
        productName={availabilityProduct || ''}
      />

      {/* Comment modal */}
      <Modal
        isOpen={commentModal.open}
        onClose={() => setCommentModal({ open: false, lineId: null, value: '' })}
        size="sm"
      >
        <Modal.Header>
          <Modal.Title>Comentario del producto</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <textarea
            className="order-detail__comment-textarea"
            value={commentModal.value}
            onChange={(e) => setCommentModal((prev) => ({ ...prev, value: e.target.value }))}
            placeholder="Escribí un comentario para este producto..."
            rows={4}
            autoFocus
          />
        </Modal.Body>
        <Modal.Footer align="right">
          <Button variant="outlined" color="secondary" onClick={() => setCommentModal({ open: false, lineId: null, value: '' })}>
            Cancelar
          </Button>
          <Button variant="filled" color="primary" onClick={saveComment}>
            Guardar
          </Button>
        </Modal.Footer>
      </Modal>

      {/* QW-7: Validation modal */}
      <Modal
        isOpen={validationModal.open}
        onClose={() => setValidationModal({ open: false, issues: [], action: null })}
        size="md"
      >
        <Modal.Header>
          <Modal.Title>
            {validationModal.hasBlockers ? 'No se puede confirmar' : 'Revisar antes de confirmar'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <ValidationChecklist issues={validationModal.issues} />
        </Modal.Body>
        <Modal.Footer align="right">
          {validationModal.hasBlockers ? (
            <Button
              variant="filled"
              color="primary"
              onClick={() => setValidationModal({ open: false, issues: [], action: null })}
            >
              Entendido
            </Button>
          ) : (
            <>
              <Button
                variant="outlined"
                color="secondary"
                onClick={() => setValidationModal({ open: false, issues: [], action: null })}
              >
                Volver a editar
              </Button>
              <Button
                variant="filled"
                color="primary"
                onClick={handleValidationConfirm}
              >
                Confirmar de todas formas
              </Button>
            </>
          )}
        </Modal.Footer>
      </Modal>

      {/* Quote image (hidden, for JPG generation) */}
      <OrderQuoteImage ref={quoteRef} data={quoteData} />

    </div>
  )
}

export default OrderDetail
