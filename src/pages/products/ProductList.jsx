import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { GripVertical, Plus, CalendarSearch, Search, PackageSearch, Armchair, AlertTriangle, Lock } from 'lucide-react'
import { useListFilters } from '@/hooks/useListFilters'
import EmptyState from '@/components/ui/EmptyState/EmptyState'
import { DndContext, DragOverlay, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { restrictToVerticalAxis, restrictToParentElement } from '@dnd-kit/modifiers'
import { CSS } from '@dnd-kit/utilities'
import SectionHeader from '@/components/layout/SectionHeader/SectionHeader'
import FilterToolbar from '@/components/ui/FilterToolbar/FilterToolbar'
import Input from '@/components/ui/Input/Input'
import Select from '@/components/ui/Select/Select'
import Button from '@/components/ui/Button/Button'
import Card from '@/components/ui/Card/Card'
import Fab from '@/components/ui/Fab/Fab'
import Table from '@/components/ui/Table/Table'
import useTableSort from '@/hooks/useTableSort'
import { useAuth } from '@/hooks/useAuth'
import { formatNumber } from '@/utils/formatters'

const INITIAL_PRODUCTS = [
  {
    id: 1, name: 'Silla Tiffany Cristal', order: 1, pax: null, adminOnly: false,
    productCategory: { id: 1, name: 'Sillas' },
    productCharacteristics: [{ id: 1, name: 'Almohadón Blanco', description: '' }, { id: 2, name: 'Almohadón Negro', description: '' }],
    picture: '/images/products/silla-tiffany-cristal.png',
    smallPicture: '/images/products/silla-tiffany-cristal.png',
    thumbPicture: '/images/products/silla-tiffany-cristal.png',
    tags: [{ id: 1, name: 'Premium' }],
    stock: { value: 250, stockConditions: [{ name: 'Buen estado', value: 250 }] },
  },
  {
    id: 2, name: 'Silla Tiffany Negra', order: 2, pax: null, adminOnly: false,
    productCategory: { id: 1, name: 'Sillas' },
    productCharacteristics: [{ id: 2, name: 'Almohadón Negro', description: '' }],
    picture: '/images/products/silla-tiffany-negra.png',
    smallPicture: '/images/products/silla-tiffany-negra.png',
    thumbPicture: '/images/products/silla-tiffany-negra.png',
    tags: [],
    stock: { value: 250, stockConditions: [{ name: 'Buen estado', value: 250 }] },
  },
  {
    id: 3, name: 'Silla Tiffany Bronce', order: 3, pax: null, adminOnly: false,
    productCategory: { id: 1, name: 'Sillas' },
    productCharacteristics: [{ id: 1, name: 'Almohadón Blanco', description: '' }],
    picture: '/images/products/silla-tiffany-bronce.png',
    smallPicture: '/images/products/silla-tiffany-bronce.png',
    thumbPicture: '/images/products/silla-tiffany-bronce.png',
    tags: [{ id: 4, name: 'Rústico' }],
    stock: { value: 220, stockConditions: [{ name: 'Buen estado', value: 220 }] },
  },
  {
    id: 4, name: 'Silla Tiffany Blanca', order: 4, pax: null, adminOnly: false,
    productCategory: { id: 1, name: 'Sillas' },
    productCharacteristics: [{ id: 1, name: 'Almohadón Blanco', description: '' }],
    picture: '/images/products/silla-tiffany-blanca.png',
    smallPicture: '/images/products/silla-tiffany-blanca.png',
    thumbPicture: '/images/products/silla-tiffany-blanca.png',
    tags: [{ id: 3, name: 'Clásico' }],
    stock: { value: 60, stockConditions: [{ name: 'Buen estado', value: 60 }] },
  },
  {
    id: 5, name: 'Silla Royal Cristal', order: 5, pax: null, adminOnly: true,
    productCategory: { id: 1, name: 'Sillas' },
    productCharacteristics: [{ id: 1, name: 'Almohadón Blanco', description: '' }, { id: 2, name: 'Almohadón Negro', description: '' }],
    picture: '/images/products/silla-royal-cristal.png',
    smallPicture: '/images/products/silla-royal-cristal.png',
    thumbPicture: '/images/products/silla-royal-cristal.png',
    tags: [{ id: 1, name: 'Premium' }],
    stock: { value: 23, stockConditions: [{ name: 'Buen estado', value: 23 }] },
  },
  {
    id: 6, name: 'Silla Oval Gold Rose', order: 6, pax: null, adminOnly: false,
    productCategory: { id: 1, name: 'Sillas' },
    productCharacteristics: [{ id: 1, name: 'Almohadón Blanco', description: '' }],
    picture: '/images/products/silla-oval-gold.png',
    smallPicture: '/images/products/silla-oval-gold.png',
    thumbPicture: '/images/products/silla-oval-gold.png',
    tags: [],
    stock: { value: 200, stockConditions: [{ name: 'Buen estado', value: 200 }] },
  },
  {
    id: 7, name: 'Silla Oval Silver', order: 7, pax: null, adminOnly: false,
    productCategory: { id: 1, name: 'Sillas' },
    productCharacteristics: [{ id: 1, name: 'Almohadón Blanco', description: '' }],
    picture: '/images/products/silla-oval-silver.png',
    smallPicture: '/images/products/silla-oval-silver.png',
    thumbPicture: '/images/products/silla-oval-silver.png',
    tags: [{ id: 2, name: 'Nuevo' }],
    stock: { value: 200, stockConditions: [{ name: 'Buen estado', value: 200 }] },
  },
  {
    id: 8, name: 'Silla Crossback Madera', order: 8, pax: null, adminOnly: false,
    productCategory: { id: 1, name: 'Sillas' },
    productCharacteristics: [{ id: 1, name: 'Almohadón Blanco', description: '' }, { id: 2, name: 'Almohadón Negro', description: '' }],
    picture: '/images/products/silla-crossback.png',
    smallPicture: '/images/products/silla-crossback.png',
    thumbPicture: '/images/products/silla-crossback.png',
    tags: [{ id: 4, name: 'Rústico' }],
    stock: { value: 250, stockConditions: [{ name: 'Buen estado', value: 250 }] },
  },
  {
    id: 9, name: 'Mesa Redonda 1.80m', order: 9, pax: 10, adminOnly: false,
    productCategory: { id: 2, name: 'Mesas' },
    productCharacteristics: [],
    picture: '/images/products/mesa-redonda.png',
    smallPicture: '/images/products/mesa-redonda.png',
    thumbPicture: '/images/products/mesa-redonda.png',
    tags: [],
    stock: { value: 50, stockConditions: [{ name: 'Buen estado', value: 50 }] },
  },
  {
    id: 10, name: 'Mesa Rectangular 2.40m', order: 10, pax: 12, adminOnly: true,
    productCategory: { id: 2, name: 'Mesas' },
    productCharacteristics: [],
    picture: '/images/products/mesa-rectangular.png',
    smallPicture: '/images/products/mesa-rectangular.png',
    thumbPicture: '/images/products/mesa-rectangular.png',
    tags: [{ id: 1, name: 'Premium' }],
    stock: { value: 30, stockConditions: [{ name: 'Buen estado', value: 30 }] },
  },
]

const CATEGORIES = [
  { value: 1, label: 'Sillas' },
  { value: 2, label: 'Mesas' },
  { value: 3, label: 'Manteles' },
  { value: 4, label: 'Vajilla' },
  { value: 5, label: 'Decoración' },
]

const getStockBuenEstado = (stock) =>
  stock?.stockConditions?.find((sc) => sc.name === 'Buen estado')?.value ?? 0

const ORDERED_QUANTITIES = { 1: 230, 4: 55, 5: 20, 9: 45 }

const getStockWarning = (product) => {
  const ordered = ORDERED_QUANTITIES[product.id]
  if (!ordered) return null
  const available = getStockBuenEstado(product.stock)
  if (ordered > available * 0.8) return { ordered, available }
  return null
}

const COLUMNS = [
  {
    key: 'grip',
    header: '',
    width: '56px',
    headerClassName: 'page-products__th--grip',
    cellClassName: 'page-products__td--grip',
  },
  {
    key: 'name',
    header: 'Producto',
    sortKey: 'name',
    minWidth: '280px',
    render: (value, row) => (
      <div className="page-products__product-info">
        <div className="page-products__product-image">
          <img
            src={row.thumbPicture}
            alt={row.name}
            onError={(e) => {
              e.target.style.display = 'none'
            }}
          />
        </div>
        <div className="page-products__product-details">
          <span className={`page-products__product-name${row.adminOnly ? ' page-products__product-name--admin-only' : ''}`}>
            {row.adminOnly && <Lock size={14} className="page-products__admin-lock" />}
            {row.name}
          </span>
          {row.tags?.length > 0 && (
            <div className="page-products__product-tags">
              {row.tags.map((tag) => (
                <span key={tag.id} className="page-products__tag">{tag.name}</span>
              ))}
            </div>
          )}
        </div>
      </div>
    ),
  },
  {
    key: 'productCategory',
    header: 'Categoría',
    width: '180px',
    align: 'center',
    render: (value) => (
      <span className="page-products__category-tag">
        {value?.name}
      </span>
    ),
  },
  {
    key: 'stock',
    header: 'Stock',
    width: '120px',
    align: 'right',
    headerClassName: 'page-products__th--stock',
    cellClassName: 'page-products__td--stock',
    render: (value, row) => {
      const warning = getStockWarning(row)
      return (
        <div className="page-products__stock">
          <span className="page-products__stock-value">{formatNumber(getStockBuenEstado(value))}</span>
          {warning && (
            <span className="page-products__stock-ordered">
              <AlertTriangle size={14} />
              {formatNumber(warning.ordered)} reservado
            </span>
          )}
        </div>
      )
    },
  },
]

function SortableRow({ product, columns, onClick }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: product.id,
    transition: {
      duration: 150,
      easing: 'cubic-bezier(0.25, 1, 0.5, 1)',
    },
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  }

  return (
    <tr
      ref={setNodeRef}
      style={style}
      className={`table__row table__row--clickable ${isDragging ? 'page-products__row--placeholder' : ''}`}
      onClick={onClick}
    >
      {columns.map((col) => {
        if (col.key === 'grip') {
          return (
            <td key={col.key} className={`table__td ${col.cellClassName || ''}`}>
              <button
                type="button"
                className="page-products__grip-button"
                {...attributes}
                {...listeners}
                onClick={(e) => e.stopPropagation()}
              >
                <GripVertical size={18} className="page-products__grip-icon" />
              </button>
            </td>
          )
        }

        const alignClass = col.align === 'center'
          ? 'table__td--center'
          : col.align === 'right'
          ? 'table__td--right'
          : ''

        return (
          <td key={col.key} className={`table__td ${alignClass} ${col.cellClassName || ''}`}>
            {col.render ? col.render(product[col.key], product) : product[col.key]}
          </td>
        )
      })}
    </tr>
  )
}

function RowOverlay({ product }) {
  return (
    <div className="page-products__row-overlay">
      <div className="page-products__overlay-grip">
        <GripVertical size={18} />
      </div>
      <div className="page-products__overlay-product">
        <div className="page-products__product-image">
          <img
            src={product.thumbPicture}
            alt={product.name}
            onError={(e) => {
              e.target.style.display = 'none'
            }}
          />
        </div>
        <div className="page-products__product-details">
          <span className="page-products__product-name">{product.name}</span>
        </div>
      </div>
      <div className="page-products__overlay-category">
        <span className="page-products__category-tag">
          {product.productCategory?.name}
        </span>
      </div>
      <div className="page-products__overlay-stock">
        <div className="page-products__stock">
          <span className="page-products__stock-value">{formatNumber(getStockBuenEstado(product.stock))}</span>
        </div>
      </div>
    </div>
  )
}


function ProductList() {
  const navigate = useNavigate()
  const [products, setProducts] = useState(INITIAL_PRODUCTS)
  const { filters, setFilter, clearFilters, hasFilters } = useListFilters({ searchTerm: '', selectedCategory: '' })
  const { searchTerm, selectedCategory } = filters
  const [activeId, setActiveId] = useState(null)
  const { isAdmin } = useAuth()

  const activeProduct = products.find((p) => p.id === activeId)
  const visibleColumns = isAdmin ? COLUMNS : COLUMNS.filter((c) => c.key !== 'grip')

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const filteredProducts = products.filter((product) => {
    if (!isAdmin && product.adminOnly) return false
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = !selectedCategory || product.productCategory.id === Number(selectedCategory)
    return matchesSearch && matchesCategory
  })

  const { sortedItems, sortConfig, toggleSort, resetSort } = useTableSort(filteredProducts)


  const handleDragStart = (event) => {
    setActiveId(event.active.id)
  }

  const handleDragEnd = (event) => {
    const { active, over } = event
    setActiveId(null)

    if (active.id !== over?.id) {
      resetSort()
      setProducts((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id)
        const newIndex = items.findIndex((item) => item.id === over.id)
        return arrayMove(items, oldIndex, newIndex)
      })
    }
  }

  const handleDragCancel = () => {
    setActiveId(null)
  }

  const handleRowClick = (productId) => {
    navigate(`/productos/${productId}`)
  }

  const renderBody = isAdmin
    ? (data) => (
      <SortableContext
        items={data.map((p) => p.id)}
        strategy={verticalListSortingStrategy}
      >
        <tbody>
          {data.map((product) => (
            <SortableRow
              key={product.id}
              product={product}
              columns={visibleColumns}
              onClick={() => handleRowClick(product.id)}
            />
          ))}
        </tbody>
      </SortableContext>
    )
    : (data) => (
      <tbody>
        {data.map((product) => (
          <tr
            key={product.id}
            className="table__row table__row--clickable"
            onClick={() => handleRowClick(product.id)}
          >
            {visibleColumns.map((col) => {
              const alignClass = col.align === 'center'
                ? 'table__td--center'
                : col.align === 'right'
                ? 'table__td--right'
                : ''
              return (
                <td key={col.key} className={`table__td ${alignClass} ${col.cellClassName || ''}`}>
                  {col.render ? col.render(product[col.key], product) : product[col.key]}
                </td>
              )
            })}
          </tr>
        ))}
      </tbody>
    )

  const tableCard = (
    <Card padding={false} className="page-products__list">
      {filteredProducts.length === 0 ? (
        <EmptyState
            icon={PackageSearch}
            title="No se encontraron productos"
            description="Intenta con otros términos de búsqueda"
            onAction={clearFilters}
          />
      ) : (
        <Table
          columns={visibleColumns}
          data={sortedItems}
          sortConfig={sortConfig}
          onSort={toggleSort}
          renderBody={renderBody}
          tableClassName="page-products__table"
        />
      )}
    </Card>
  )

  return (
    <div className="page-products">
      <SectionHeader
        icon={Armchair}
        title="Productos"
        subtitle="Gestionar stock, categorías y estados."
      >
        <Button variant="filled" color="secondary" icon={CalendarSearch}>
          Consultar disponibilidad
        </Button>
      </SectionHeader>

      <FilterToolbar onClear={clearFilters} showClear={hasFilters}>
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

      {isAdmin ? (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragCancel={handleDragCancel}
          modifiers={[restrictToVerticalAxis, restrictToParentElement]}
        >
          {tableCard}
          <DragOverlay
            dropAnimation={{
              duration: 200,
              easing: 'cubic-bezier(0.18, 0.67, 0.6, 1.22)',
            }}
          >
            {activeProduct ? <RowOverlay product={activeProduct} /> : null}
          </DragOverlay>
        </DndContext>
      ) : tableCard}

      <Fab icon={Plus} color="primary" onClick={() => navigate('/productos/crear')}>
        Crear producto
      </Fab>
    </div>
  )
}

export default ProductList
