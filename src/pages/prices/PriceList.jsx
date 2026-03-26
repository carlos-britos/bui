import { useState, useRef, useEffect } from 'react'
import { Search, DollarSign, Pencil, Columns3, Undo2, Upload, ArrowLeft, Download, Settings2, LoaderCircle, Lock } from 'lucide-react'
import { useListFilters } from '@/hooks/useListFilters'
import EmptyState from '@/components/ui/EmptyState/EmptyState'
import ConfirmModal from '@/components/ui/ConfirmModal/ConfirmModal'
import SectionHeader from '@/components/layout/SectionHeader/SectionHeader'
import FilterToolbar from '@/components/ui/FilterToolbar/FilterToolbar'
import Input from '@/components/ui/Input/Input'
import Select from '@/components/ui/Select/Select'
import Datepicker from '@/components/ui/Datepicker/Datepicker'
import Button from '@/components/ui/Button/Button'
import Card from '@/components/ui/Card/Card'
import Modal from '@/components/ui/Modal/Modal'
import AdminOnly from '@/components/auth/AdminOnly'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/hooks/useToast'

// Mock products data (shared with ProductList)
const INITIAL_PRODUCTS = [
  { id: 1, name: 'Silla Tiffany Cristal', category: 'Sillas', adminOnly: false },
  { id: 2, name: 'Silla Tiffany Negra', category: 'Sillas', adminOnly: false },
  { id: 3, name: 'Silla Tiffany Bronce', category: 'Sillas', adminOnly: false },
  { id: 4, name: 'Silla Tiffany Blanca', category: 'Sillas', adminOnly: false },
  { id: 5, name: 'Silla Royal Cristal', category: 'Sillas', adminOnly: true },
  { id: 6, name: 'Silla Oval Gold Rose', category: 'Sillas', adminOnly: false },
  { id: 7, name: 'Silla Oval Silver', category: 'Sillas', adminOnly: false },
  { id: 8, name: 'Silla Crossback Madera', category: 'Sillas', adminOnly: false },
  { id: 9, name: 'Mesa Redonda 1.80m', category: 'Mesas', adminOnly: false },
  { id: 10, name: 'Mesa Rectangular 2.40m', category: 'Mesas', adminOnly: true },
  { id: 11, name: 'Trono Individual Mimbre', category: 'Sillas', adminOnly: false },
  { id: 12, name: 'Banco de bodas largo 4 cuerpos', category: 'Sillas', adminOnly: false },
  { id: 13, name: 'Trono Individual Luis XV Negro', category: 'Sillas', adminOnly: false },
  { id: 14, name: 'Butaca ceremonia novios madera larga', category: 'Sillas', adminOnly: false },
  { id: 15, name: 'Escritorio antiguo', category: 'Mesas', adminOnly: false },
  { id: 16, name: 'Lámpara de pie madera', category: 'Decoración', adminOnly: false },
  { id: 17, name: 'Lámpara de pie negra', category: 'Decoración', adminOnly: false },
]

const CATEGORIES = [
  { value: 'sillas', label: 'Sillas' },
  { value: 'mesas', label: 'Mesas' },
  { value: 'manteles', label: 'Manteles' },
  { value: 'vajilla', label: 'Vajilla' },
  { value: 'decoracion', label: 'Decoración' },
]

const MONTHS = [
  { value: 'enero', label: 'Enero' },
  { value: 'febrero', label: 'Febrero' },
  { value: 'marzo', label: 'Marzo' },
  { value: 'abril', label: 'Abril' },
  { value: 'mayo', label: 'Mayo' },
  { value: 'junio', label: 'Junio' },
  { value: 'julio', label: 'Julio' },
  { value: 'agosto', label: 'Agosto' },
  { value: 'septiembre', label: 'Septiembre' },
  { value: 'octubre', label: 'Octubre' },
  { value: 'noviembre', label: 'Noviembre' },
  { value: 'diciembre', label: 'Diciembre' },
]

// Initial price columns with mock data
const INITIAL_COLUMNS = [
  { id: 'enero', label: 'Enero', startDate: '2025-01-01', endDate: '2025-01-31' },
  { id: 'febrero', label: 'Febrero', startDate: '2025-02-01', endDate: '2025-02-28' },
  { id: 'marzo', label: 'Marzo', startDate: '2025-03-01', endDate: '2025-03-31' },
  { id: 'abril', label: 'Abril', startDate: '2025-04-01', endDate: '2025-04-30' },
  { id: 'mayo', label: 'Mayo', startDate: '2025-05-01', endDate: '2025-05-31' },
  { id: 'junio', label: 'Junio', startDate: '2025-06-01', endDate: '2025-06-30' },
  { id: 'julio', label: 'Julio', startDate: '2025-07-01', endDate: '2025-07-31' },
  { id: 'agosto', label: 'Agosto', startDate: '2025-08-01', endDate: '2025-08-31' },
  { id: 'septiembre', label: 'Septiembre', startDate: '2025-09-01', endDate: '2025-09-30' },
  { id: 'octubre', label: 'Octubre', startDate: '2025-10-01', endDate: '2025-10-31' },
  { id: 'noviembre', label: 'Noviembre', startDate: '2025-11-01', endDate: '2025-11-30' },
  { id: 'diciembre', label: 'Diciembre', startDate: '2025-12-01', endDate: '2025-12-31' },
]

// Format date range for display
const formatDateRange = (startDate, endDate) => {
  if (!startDate || !endDate) return null
  const options = { day: 'numeric', month: 'short' }
  const start = new Date(startDate + 'T00:00:00')
  const end = new Date(endDate + 'T00:00:00')
  return `${start.toLocaleDateString('es-AR', options)} - ${end.toLocaleDateString('es-AR', options)}`
}

// Generate random prices for mock data
const generateInitialPrices = (products, columns) => {
  const prices = {}
  products.forEach((product) => {
    prices[product.id] = {}
    columns.forEach((col) => {
      prices[product.id][col.id] = Math.floor(Math.random() * 95000) + 5000
    })
  })
  return prices
}

// Format price with thousands separator
const formatPrice = (value) => {
  if (value === null || value === undefined || value === '') return ''
  return new Intl.NumberFormat('es-AR').format(value)
}

// Parse price string to number
const parsePrice = (value) => {
  if (!value) return 0
  const cleaned = value.replace(/[^\d]/g, '')
  return parseInt(cleaned, 10) || 0
}

// Editable price cell component
function PriceCell({ value, onChange, productId, columnId, readOnly }) {
  const [isEditing, setIsEditing] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [editValue, setEditValue] = useState('')
  const inputRef = useRef(null)

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [isEditing])

  const handleStartEdit = () => {
    setEditValue(value?.toString() || '')
    setIsEditing(true)
  }

  const handleSave = () => {
    const newValue = parsePrice(editValue)
    if (newValue === value) {
      setIsEditing(false)
      return
    }
    setIsEditing(false)
    setIsLoading(true)
    setTimeout(() => {
      onChange(productId, columnId, newValue)
      setIsLoading(false)
    }, 1000)
  }

  const handleCancel = () => {
    setIsEditing(false)
    setEditValue('')
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSave()
    } else if (e.key === 'Escape') {
      handleCancel()
    }
  }

  const handleInputChange = (e) => {
    // Only allow numbers
    const value = e.target.value.replace(/[^\d]/g, '')
    setEditValue(value)
  }

  const hasChanges = parsePrice(editValue) !== value

  if (readOnly) {
    return (
      <div className="page-prices__price-display page-prices__price-display--readonly">
        <span className="page-prices__price-value">
          ${formatPrice(value)}
        </span>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="page-prices__price-display page-prices__price-display--loading">
        <LoaderCircle size={18} className="page-prices__price-loader" />
        <span className="page-prices__price-value">
          ${formatPrice(editValue)}
        </span>
      </div>
    )
  }

  if (isEditing) {
    return (
      <div className="page-prices__price-edit">
        {hasChanges && (
          <button
            type="button"
            className="page-prices__price-revert"
            onMouseDown={(e) => {
              e.preventDefault()
              handleCancel()
            }}
            aria-label="Revertir cambio"
          >
            <Undo2 size={14} />
          </button>
        )}
        <span className="page-prices__price-symbol">$</span>
        <input
          ref={inputRef}
          type="text"
          value={formatPrice(editValue)}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onBlur={handleSave}
          className="page-prices__price-input"
        />
      </div>
    )
  }

  return (
    <button
      type="button"
      className="page-prices__price-display"
      onClick={handleStartEdit}
      aria-label={`Editar precio: $${formatPrice(value)}`}
    >
      <Pencil size={14} className="page-prices__price-edit-icon" />
      <span className="page-prices__price-value">
        ${formatPrice(value)}
      </span>
    </button>
  )
}

// Add column modal
function AddColumnModal({ isOpen, onClose, onAdd }) {
  const [name, setName] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  const isFormValid = name.trim() && startDate && endDate

  const handleAdd = () => {
    if (isFormValid) {
      const columnId = name.toLowerCase().replace(/\s+/g, '-') + '-' + Date.now()
      onAdd({
        id: columnId,
        label: name,
        startDate,
        endDate
      })
      onClose()
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="sm">
      <Modal.Header>
        <Modal.Title>Agregar columna de precios</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <div className="page-prices__modal-form">
          <Input
            label="Nombre"
            placeholder="Ej: Temporada alta"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <div className="page-prices__modal-dates">
            <Datepicker
              label="Fecha de inicio"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              max={endDate || undefined}
            />
            <Datepicker
              label="Fecha de fin"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              min={startDate || undefined}
            />
          </div>
        </div>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="outlined" color="secondary" onClick={onClose}>
          Cancelar
        </Button>
        <Button
          variant="filled"
          color="primary"
          onClick={handleAdd}
          disabled={!isFormValid}
        >
          Agregar
        </Button>
      </Modal.Footer>
    </Modal>
  )
}

// Edit column modal
function EditColumnModal({ isOpen, onClose, onSave, onDelete, column, products, prices, onPriceChange }) {
  const [name, setName] = useState(column?.label || '')
  const [startDate, setStartDate] = useState(column?.startDate || '')
  const [endDate, setEndDate] = useState(column?.endDate || '')
  const [percentageModifier, setPercentageModifier] = useState('')
  const [isCsvMode, setIsCsvMode] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [showPercentagePreview, setShowPercentagePreview] = useState(false)
  const fileInputRef = useRef(null)
  const priceListRef = useRef(null)
  const toast = useToast()

  const handlePriceKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      const inputs = priceListRef.current?.querySelectorAll('.page-prices__modal-price-input input')
      if (!inputs) return
      const currentIndex = Array.from(inputs).indexOf(e.target)
      const nextInput = inputs[currentIndex + 1]
      if (nextInput) {
        nextInput.focus()
        nextInput.select()
      }
    }
  }

  const isFormValid = name.trim()

  const handleSave = () => {
    if (isFormValid && column) {
      onSave({
        ...column,
        label: name,
        startDate,
        endDate
      })
      onClose()
    }
  }

  const handleDeleteClick = () => {
    setShowDeleteConfirm(true)
  }

  const handleDeleteConfirm = () => {
    if (column) {
      onDelete(column.id)
      onClose()
    }
  }

  const handleDeleteCancel = () => {
    setShowDeleteConfirm(false)
  }

  const handleCsvUpload = () => {
    setIsCsvMode(true)
  }

  const handleBackFromCsv = () => {
    setIsCsvMode(false)
  }

  const handleDownloadExample = () => {
    // TODO: Implementar descarga de archivo CSV de ejemplo
    toast.info('Descarga de CSV de ejemplo no disponible aún')
  }

  const handleFileSelect = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      // TODO: Procesar archivo CSV
      toast.success(`Archivo "${file.name}" cargado correctamente`)
      setIsCsvMode(false)
    }
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) {
      // TODO: Procesar archivo CSV
      toast.success(`Archivo "${file.name}" cargado correctamente`)
      setIsCsvMode(false)
    }
  }

  const handlePercentageChange = (e) => {
    // Allow numbers, negative sign at the start, and decimal point
    const value = e.target.value.replace(/[^\d.-]/g, '')
    // Ensure only one negative sign at the start and one decimal point
    const sanitized = value
      .replace(/(?!^)-/g, '') // Remove any - not at start
      .replace(/(\..*)\./g, '$1') // Remove extra decimal points
    setPercentageModifier(sanitized)
  }

  const handleShowPreview = () => {
    if (percentageModifier && percentageModifier !== '-') {
      setShowPercentagePreview(true)
    }
  }

  const handleApplyPercentage = () => {
    const percentage = parseFloat(percentageModifier)
    if (!isNaN(percentage) && column) {
      products.forEach((product) => {
        const currentPrice = prices[product.id]?.[column.id] || 0
        const newPrice = Math.round(currentPrice * (1 + percentage / 100))
        onPriceChange(product.id, column.id, Math.max(0, newPrice))
      })
      setPercentageModifier('')
      setShowPercentagePreview(false)
    }
  }

  const handleCancelPreview = () => {
    setShowPercentagePreview(false)
  }

  // Calculate preview prices
  const getPreviewPrices = () => {
    const percentage = parseFloat(percentageModifier)
    if (isNaN(percentage)) return []

    return products.map((product) => {
      const currentPrice = prices[product.id]?.[column.id] || 0
      const newPrice = Math.round(currentPrice * (1 + percentage / 100))
      const difference = newPrice - currentPrice
      return {
        id: product.id,
        name: product.name,
        currentPrice,
        newPrice: Math.max(0, newPrice),
        difference,
        percentageChange: percentage
      }
    })
  }

  if (!column) return null

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="lg" closeOnOverlay={false}>
      <Modal.Header>
        <Modal.Title>Editar lista de precios</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <div className="page-prices__modal-form">
          <Input
            label="Nombre"
            placeholder="Ej: Temporada alta"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <div className="page-prices__modal-dates">
            <Datepicker
              label="Fecha de inicio"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              max={endDate || undefined}
            />
            <Datepicker
              label="Fecha de fin"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              min={startDate || undefined}
            />
          </div>

          <div className="page-prices__modal-products">
            <div className="page-prices__modal-products-header">
              {isCsvMode ? (
                <>
                  <Button
                    variant="ghost"
                    color="secondary"
                    size="sm"
                    icon={ArrowLeft}
                    onClick={handleBackFromCsv}
                  >
                    Volver
                  </Button>
                  <Button
                    variant="outlined"
                    color="secondary"
                    size="sm"
                    icon={Download}
                    onClick={handleDownloadExample}
                  >
                    Descargar CSV
                  </Button>
                </>
              ) : (
                <>
                  <span className="page-prices__modal-products-title">Productos de la columna</span>
                  <Button
                    variant="outlined"
                    color="secondary"
                    size="sm"
                    icon={Upload}
                    onClick={handleCsvUpload}
                  >
                    Cargar CSV
                  </Button>
                </>
              )}
            </div>

            {isCsvMode ? (
              <div
                className={`page-prices__csv-dropzone ${isDragging ? 'page-prices__csv-dropzone--dragging' : ''}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv"
                  onChange={handleFileChange}
                  className="page-prices__csv-input"
                />
                <div className="page-prices__csv-dropzone-content">
                  <Upload size={48} strokeWidth={1.5} className="page-prices__csv-dropzone-icon" />
                  <p className="page-prices__csv-dropzone-text">
                    Arrastrá y soltá tu archivo CSV aquí
                  </p>
                  <span className="page-prices__csv-dropzone-divider">o</span>
                  <Button
                    variant="outlined"
                    color="primary"
                    icon={Upload}
                    onClick={handleFileSelect}
                  >
                    Seleccionar archivo
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <div className="page-prices__modal-products-list" ref={priceListRef}>
                  <table className="page-prices__modal-table">
                    <thead>
                      <tr>
                        <th>Producto</th>
                        <th>Precio</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map((product) => (
                        <tr key={product.id}>
                          <td>
                            <span className={product.adminOnly ? 'page-prices__product-name--admin-only' : ''}>
                              {product.adminOnly && <Lock size={12} className="page-prices__admin-lock" />}
                              {product.name}
                            </span>
                          </td>
                          <td>
                            <div className="page-prices__modal-price-input">
                              <span>$</span>
                              <input
                                type="text"
                                value={formatPrice(prices[product.id]?.[column.id] || 0)}
                                onChange={(e) => {
                                  const value = e.target.value.replace(/[^\d]/g, '')
                                  onPriceChange(product.id, column.id, parseInt(value, 10) || 0)
                                }}
                                onKeyDown={handlePriceKeyDown}
                              />
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Sección de modificación masiva de precios */}
                <div className="page-prices__modal-bulk-modifier">
                  <span className="page-prices__modal-bulk-label">Modificar lista en un</span>
                  <div className="page-prices__modal-bulk-input-wrapper">
                    <input
                      type="text"
                      value={percentageModifier}
                      onChange={handlePercentageChange}
                      placeholder="0"
                      className="page-prices__modal-bulk-input"
                    />
                    <span className="page-prices__modal-bulk-percent">%</span>
                  </div>
                  <Button
                    variant="filled"
                    color="black"
                    onClick={handleShowPreview}
                    disabled={!percentageModifier || percentageModifier === '-'}
                  >
                    Modificar
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      </Modal.Body>
      <Modal.Footer align="between">
        <Button variant="outlined" color="error" onClick={handleDeleteClick}>
          Eliminar
        </Button>
        <div className="page-prices__modal-footer-actions">
          <Button variant="outlined" color="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            variant="filled"
            color="primary"
            onClick={handleSave}
            disabled={!isFormValid}
          >
            Confirmar
          </Button>
        </div>
      </Modal.Footer>

      {/* Delete Confirmation Dialog */}
      <ConfirmModal
        isOpen={showDeleteConfirm}
        onClose={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        title="Eliminar lista de precios"
        message={
          <>
            <p>¿Estás seguro de que querés eliminar la lista <strong>"{column?.label}"</strong>?</p>
            <p style={{ marginTop: '0.5rem' }}>Esta acción no se puede deshacer y se perderán todos los precios asociados.</p>
          </>
        }
        confirmLabel="Sí, eliminar"
      />

      {/* Percentage Preview Dialog */}
      {showPercentagePreview && (
        <Modal isOpen={showPercentagePreview} onClose={handleCancelPreview} size="md">
          <Modal.Header>
            <Modal.Title>Vista previa de cambios</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <div className="page-prices__preview-dialog">
              <p className="page-prices__preview-summary">
                {parseFloat(percentageModifier) >= 0 ? 'Aumento' : 'Descuento'} del <strong>{Math.abs(parseFloat(percentageModifier))}%</strong> en todos los precios
              </p>
              <div className="page-prices__preview-list">
                <table className="page-prices__preview-table">
                  <thead>
                    <tr>
                      <th>Producto</th>
                      <th>Precio actual</th>
                      <th>Nuevo precio</th>
                      <th>Diferencia</th>
                    </tr>
                  </thead>
                  <tbody>
                    {getPreviewPrices().slice(0, 5).map((item) => (
                      <tr key={item.id}>
                        <td>{item.name}</td>
                        <td className="page-prices__preview-price">${formatPrice(item.currentPrice)}</td>
                        <td className="page-prices__preview-price page-prices__preview-price--new">
                          ${formatPrice(item.newPrice)}
                        </td>
                        <td className={`page-prices__preview-diff ${item.difference >= 0 ? 'page-prices__preview-diff--positive' : 'page-prices__preview-diff--negative'}`}>
                          {item.difference >= 0 ? '+' : ''}{formatPrice(item.difference)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {products.length > 5 && (
                  <p className="page-prices__preview-more">
                    ... y {products.length - 5} productos más
                  </p>
                )}
              </div>
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="outlined" color="secondary" onClick={handleCancelPreview}>
              Cancelar
            </Button>
            <Button variant="filled" color="primary" onClick={handleApplyPercentage}>
              Aplicar cambios
            </Button>
          </Modal.Footer>
        </Modal>
      )}
    </Modal>
  )
}

function PriceList() {
  const { isAdmin } = useAuth()
  const [products] = useState(INITIAL_PRODUCTS)
  const [columns, setColumns] = useState(INITIAL_COLUMNS)
  const [prices, setPrices] = useState(() =>
    generateInitialPrices(INITIAL_PRODUCTS, INITIAL_COLUMNS)
  )
  const { filters, setFilter, clearFilters, hasFilters } = useListFilters({ searchTerm: '', selectedCategory: '' })
  const { searchTerm, selectedCategory } = filters
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingColumn, setEditingColumn] = useState(null)

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
    const matchesCategory =
      !selectedCategory ||
      product.category.toLowerCase() === selectedCategory
    return matchesSearch && matchesCategory
  })


  const handlePriceChange = (productId, columnId, newValue) => {
    setPrices((prev) => ({
      ...prev,
      [productId]: {
        ...prev[productId],
        [columnId]: newValue,
      },
    }))
  }

  const handleAddColumn = (newColumn) => {
    setColumns((prev) => [...prev, newColumn])
    // Initialize prices for the new column
    setPrices((prev) => {
      const updated = { ...prev }
      products.forEach((product) => {
        if (updated[product.id]) {
          updated[product.id][newColumn.id] = 0
        }
      })
      return updated
    })
  }

  const handleRemoveColumn = (columnId) => {
    setColumns((prev) => prev.filter((col) => col.id !== columnId))
    // Remove prices for the column
    setPrices((prev) => {
      const updated = { ...prev }
      Object.keys(updated).forEach((productId) => {
        if (updated[productId][columnId] !== undefined) {
          const { [columnId]: _, ...rest } = updated[productId]
          updated[productId] = rest
        }
      })
      return updated
    })
  }

  const handleUpdateColumn = (updatedColumn) => {
    setColumns((prev) =>
      prev.map((col) => (col.id === updatedColumn.id ? updatedColumn : col))
    )
  }

  const handleColumnClick = (column) => {
    setEditingColumn(column)
  }

  return (
    <div className="page-prices">
      <SectionHeader
        icon={DollarSign}
        title="Lista de Precios"
        subtitle="Gestiona los precios de tus productos por período."
      >
        <AdminOnly>
          <Button
            variant="filled"
            color="primary"
            icon={Columns3}
            onClick={() => setIsModalOpen(true)}
          >
            Agregar columna
          </Button>
        </AdminOnly>
      </SectionHeader>

      {/* Filters */}
      <FilterToolbar
        onClear={clearFilters}
        showClear={hasFilters}
      >
        <FilterToolbar.Field className="filter-toolbar__field--grow">
          <Input
            placeholder="Buscar producto..."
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

      {/* Price Table */}
      <Card padding={false} className="page-prices__list">
        {filteredProducts.length === 0 ? (
          <EmptyState
            icon={DollarSign}
            title="No se encontraron productos"
            description="Intenta con otros términos de búsqueda o filtros"
            onAction={clearFilters}
          />
        ) : (
          <div className="page-prices__table-wrapper">
            <table className="page-prices__table">
              <thead>
                <tr>
                  <th className="page-prices__th page-prices__th--product">
                    Producto
                  </th>
                  {columns.map((column) => (
                    <th
                      key={column.id}
                      className={`page-prices__th page-prices__th--price${isAdmin ? ' page-prices__th--clickable' : ''}`}
                      onClick={isAdmin ? () => handleColumnClick(column) : undefined}
                      title={isAdmin ? 'Clic para editar esta lista de precios' : undefined}
                    >
                      <div className="page-prices__th-content">
                        <div className="page-prices__th-name-row">
                          <span className="page-prices__th-name">{column.label}</span>
                          {isAdmin && <Settings2 size={12} className="page-prices__th-edit-icon" />}
                        </div>
                        {column.startDate && column.endDate && (
                          <span className="page-prices__th-dates">
                            {formatDateRange(column.startDate, column.endDate)}
                          </span>
                        )}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product.id} className="page-prices__row">
                    <td className="page-prices__td page-prices__td--product">
                      <span className={`page-prices__product-name${product.adminOnly ? ' page-prices__product-name--admin-only' : ''}`}>
                        {product.adminOnly && <Lock size={14} className="page-prices__admin-lock" />}
                        {product.name}
                      </span>
                    </td>
                    {columns.map((column) => (
                      <td
                        key={column.id}
                        className="page-prices__td page-prices__td--price"
                      >
                        <PriceCell
                          value={prices[product.id]?.[column.id]}
                          onChange={handlePriceChange}
                          productId={product.id}
                          columnId={column.id}
                          readOnly={!isAdmin}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Add Column Modal */}
      {isModalOpen && (
        <AddColumnModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onAdd={handleAddColumn}
        />
      )}

      {/* Edit Column Modal */}
      {editingColumn && (
        <EditColumnModal
          key={editingColumn.id}
          isOpen={!!editingColumn}
          onClose={() => setEditingColumn(null)}
          onSave={handleUpdateColumn}
          onDelete={handleRemoveColumn}
          column={editingColumn}
          products={products}
          prices={prices}
          onPriceChange={handlePriceChange}
        />
      )}
    </div>
  )
}

export default PriceList
