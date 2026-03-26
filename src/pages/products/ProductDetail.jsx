import { useState, useEffect, useRef } from 'react'
import { useClickOutside } from '../../hooks/useClickOutside'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Trash2,
  Plus,
  Pencil,
  CalendarSearch,
  Settings2,
  ImageIcon,
  GripVertical,
  PackagePlus,
  PackageMinus,
  ArrowLeftRight,
  Lock,
  Check,
} from 'lucide-react'
import BackButton from '@/components/ui/BackButton/BackButton'
import ConfirmModal from '@/components/ui/ConfirmModal/ConfirmModal'
import CategoriesModal from '@/components/ui/CategoriesModal/CategoriesModal'
import {
  DndContext,
  DragOverlay,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  horizontalListSortingStrategy,
} from '@dnd-kit/sortable'
import { restrictToParentElement } from '@dnd-kit/modifiers'
import { CSS } from '@dnd-kit/utilities'
import Card from '@/components/ui/Card/Card'
import Button from '@/components/ui/Button/Button'
import Select from '@/components/ui/Select/Select'
import Input from '@/components/ui/Input/Input'
import Modal from '@/components/ui/Modal/Modal'
import Table from '@/components/ui/Table/Table'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/hooks/useToast'
import { formatPrice, formatNumber } from '@/utils/formatters'

// ---- Mock Data ----

const CATEGORIES = [
  { value: 1, label: 'Sillas' },
  { value: 2, label: 'Mesas' },
  { value: 3, label: 'Manteles' },
  { value: 4, label: 'Vajilla' },
  { value: 5, label: 'Decoración' },
]

const ALL_TAGS = [
  { id: 1, name: 'Premium' },
  { id: 2, name: 'Nuevo' },
  { id: 3, name: 'Clásico' },
  { id: 4, name: 'Rústico' },
  { id: 5, name: 'Popular' },
]

const PRODUCTS_DB = {
  1: {
    id: '1',
    sku: 'SILLA-TIFF-001',
    code: 'T-CRISTAL',
    name: 'Silla Tiffany Cristal',
    height: 90, width: 40, length: 60,
    weight: 3.5,
    cmb: 0.04,
    pax: null,
    radio: null, radioUnit: 'cm',
    adminOnly: false,
    enabled: true,
    deleted: false,
    picture: '/images/products/silla-tiffany-cristal.png',
    productInfo: '<p>Silla elegante estilo Tiffany con estructura transparente de policarbonato. Ideal para eventos formales, casamientos y celebraciones de alta gama. Resistente a la intemperie y fácil de limpiar.</p>',
    galleryPictures: [
      '/images/products/silla-tiffany-cristal.png',
      '/images/products/silla-tiffany-negra.png',
      '/images/products/silla-tiffany-bronce.png',
      '/images/products/silla-crossback.png',
    ],
    galleryPictureBlobSignedIds: ['blob-sign-1a', 'blob-sign-1b', 'blob-sign-1c', 'blob-sign-1d'],
    galleryPictureDescriptions: ['Vista frontal', 'Vista lateral', 'Detalle estructura', 'Con almohadón'],
    productCharacteristics: [
      { id: 1, name: 'Almohadón Blanco' },
      { id: 2, name: 'Almohadón Negro' },
    ],
    productCategory: { id: 1, name: 'Sillas' },
    tags: [{ id: 1, name: 'Premium' }],
    stock: { id: 'stock-1', buenEstado: 250, deteriorado: 0, roto: 0, destruido: 0 },
  },
  2: {
    id: '2',
    sku: 'SILLA-TIFF-002',
    code: 'T-NEGRA',
    name: 'Silla Tiffany Negra',
    height: 90, width: 40, length: 60,
    weight: 3.5,
    cmb: 0.04,
    pax: null,
    radio: null, radioUnit: 'cm',
    enabled: true,
    deleted: false,
    picture: '/images/products/silla-tiffany-negra.png',
    adminOnly: false,
    productInfo: '<p>Silla Tiffany en acabado negro. Elegancia y sofisticación para eventos nocturnos y temáticos.</p>',
    galleryPictures: ['/images/products/silla-tiffany-negra.png'],
    galleryPictureBlobSignedIds: ['blob-sign-2a'],
    galleryPictureDescriptions: ['Vista frontal'],
    productCharacteristics: [
      { id: 2, name: 'Almohadón Negro' },
    ],
    productCategory: { id: 1, name: 'Sillas' },
    tags: [{ id: 3, name: 'Clásico' }],
    stock: { id: 'stock-2', buenEstado: 250, deteriorado: 0, roto: 0, destruido: 0 },
  },
  3: {
    id: '3',
    sku: 'SILLA-TIFF-003',
    code: 'T-BRONCE',
    name: 'Silla Tiffany Bronce',
    height: 90, width: 40, length: 60,
    weight: 3.8,
    cmb: 0.04,
    pax: null,
    radio: null, radioUnit: 'cm',
    enabled: true,
    deleted: false,
    picture: '/images/products/silla-tiffany-bronce.png',
    adminOnly: false,
    productInfo: '<p>Silla Tiffany con acabado bronce. Combina rusticidad y elegancia para ambientaciones cálidas.</p>',
    galleryPictures: ['/images/products/silla-tiffany-bronce.png'],
    galleryPictureBlobSignedIds: ['blob-sign-3a'],
    galleryPictureDescriptions: ['Vista frontal'],
    productCharacteristics: [
      { id: 1, name: 'Almohadón Blanco' },
    ],
    productCategory: { id: 1, name: 'Sillas' },
    tags: [{ id: 4, name: 'Rústico' }],
    stock: { id: 'stock-3', buenEstado: 220, deteriorado: 0, roto: 0, destruido: 0 },
  },
  4: {
    id: '4',
    sku: 'SILLA-TIFF-004',
    code: 'T-BLANCA',
    name: 'Silla Tiffany Blanca',
    height: 90, width: 40, length: 60,
    weight: 3.5,
    cmb: 0.04,
    pax: null,
    radio: null, radioUnit: 'cm',
    enabled: true,
    deleted: false,
    picture: '/images/products/silla-tiffany-blanca.png',
    adminOnly: false,
    productInfo: '<p>Silla Tiffany clásica en blanco. La opción más versátil para cualquier tipo de evento.</p>',
    galleryPictures: ['/images/products/silla-tiffany-blanca.png'],
    galleryPictureBlobSignedIds: ['blob-sign-4a'],
    galleryPictureDescriptions: ['Vista frontal'],
    productCharacteristics: [
      { id: 1, name: 'Almohadón Blanco' },
    ],
    productCategory: { id: 1, name: 'Sillas' },
    tags: [{ id: 3, name: 'Clásico' }],
    stock: { id: 'stock-4', buenEstado: 60, deteriorado: 0, roto: 0, destruido: 0 },
  },
  5: {
    id: '5',
    sku: 'SILLA-ROYAL-001',
    code: 'R-CRISTAL',
    name: 'Silla Royal Cristal',
    height: 95, width: 42, length: 58,
    weight: 4.2,
    cmb: 0.05,
    pax: null,
    radio: null, radioUnit: 'cm',
    enabled: true,
    deleted: false,
    picture: '/images/products/silla-royal-cristal.png',
    adminOnly: true,
    productInfo: '<p>Silla Royal con diseño premium. Respaldo alto y detalles ornamentales para eventos de lujo.</p>',
    galleryPictures: ['/images/products/silla-royal-cristal.png'],
    galleryPictureBlobSignedIds: ['blob-sign-5a'],
    galleryPictureDescriptions: ['Vista frontal'],
    productCharacteristics: [
      { id: 1, name: 'Almohadón Blanco' },
      { id: 2, name: 'Almohadón Negro' },
    ],
    productCategory: { id: 1, name: 'Sillas' },
    tags: [{ id: 1, name: 'Premium' }],
    stock: { id: 'stock-5', buenEstado: 23, deteriorado: 0, roto: 0, destruido: 0 },
  },
  6: {
    id: '6',
    sku: 'SILLA-OVAL-001',
    code: 'O-GOLD',
    name: 'Silla Oval Gold Rose',
    height: 92, width: 45, length: 55,
    weight: 3.8,
    cmb: 0.04,
    pax: null,
    radio: null, radioUnit: 'cm',
    enabled: true,
    deleted: false,
    picture: '/images/products/silla-oval-gold.png',
    adminOnly: false,
    productInfo: '<p>Silla Oval en acabado Gold Rose. Elegancia moderna con un toque de calidez.</p>',
    galleryPictures: ['/images/products/silla-oval-gold.png'],
    galleryPictureBlobSignedIds: ['blob-sign-6a'],
    galleryPictureDescriptions: ['Vista frontal'],
    productCharacteristics: [
      { id: 1, name: 'Almohadón Blanco' },
    ],
    productCategory: { id: 1, name: 'Sillas' },
    tags: [{ id: 2, name: 'Nuevo' }],
    stock: { id: 'stock-6', buenEstado: 200, deteriorado: 0, roto: 0, destruido: 0 },
  },
  7: {
    id: '7',
    sku: 'SILLA-OVAL-002',
    code: 'O-SILVER',
    name: 'Silla Oval Silver',
    height: 92, width: 45, length: 55,
    weight: 3.8,
    cmb: 0.04,
    pax: null,
    radio: null, radioUnit: 'cm',
    enabled: true,
    deleted: false,
    picture: '/images/products/silla-oval-silver.png',
    adminOnly: false,
    productInfo: '<p>Silla Oval en acabado Silver. Perfecta para eventos modernos y minimalistas.</p>',
    galleryPictures: ['/images/products/silla-oval-silver.png'],
    galleryPictureBlobSignedIds: ['blob-sign-7a'],
    galleryPictureDescriptions: ['Vista frontal'],
    productCharacteristics: [
      { id: 1, name: 'Almohadón Blanco' },
    ],
    productCategory: { id: 1, name: 'Sillas' },
    tags: [{ id: 2, name: 'Nuevo' }],
    stock: { id: 'stock-7', buenEstado: 200, deteriorado: 0, roto: 0, destruido: 0 },
  },
  8: {
    id: '8',
    sku: 'SILLA-CROSS-001',
    code: 'X-MADERA',
    name: 'Silla Crossback Madera',
    height: 88, width: 40, length: 52,
    weight: 4.0,
    cmb: 0.04,
    pax: null,
    radio: null, radioUnit: 'cm',
    enabled: true,
    deleted: false,
    picture: '/images/products/silla-crossback.png',
    adminOnly: false,
    productInfo: '<p>Silla Crossback en madera natural. Estilo rústico-chic para eventos al aire libre y bodas campestres.</p>',
    galleryPictures: ['/images/products/silla-crossback.png'],
    galleryPictureBlobSignedIds: ['blob-sign-8a'],
    galleryPictureDescriptions: ['Vista frontal'],
    productCharacteristics: [
      { id: 1, name: 'Almohadón Blanco' },
      { id: 2, name: 'Almohadón Negro' },
    ],
    productCategory: { id: 1, name: 'Sillas' },
    tags: [{ id: 4, name: 'Rústico' }],
    stock: { id: 'stock-8', buenEstado: 250, deteriorado: 0, roto: 0, destruido: 0 },
  },
  9: {
    id: '9',
    sku: 'MESA-RED-001',
    code: 'MR-180',
    name: 'Mesa Redonda 1.80m',
    height: 75, width: null, length: null,
    weight: 15.0,
    cmb: 0.25,
    pax: 10,
    radio: 90, radioUnit: 'cm',
    enabled: true,
    deleted: false,
    picture: '/images/products/mesa-redonda.png',
    adminOnly: false,
    productInfo: '<p>Mesa redonda de 1.80m de diámetro. Capacidad para 10 personas. Estructura plegable de fácil transporte.</p>',
    galleryPictures: ['/images/products/mesa-redonda.png'],
    galleryPictureBlobSignedIds: ['blob-sign-9a'],
    galleryPictureDescriptions: ['Vista frontal'],
    productCharacteristics: [],
    productCategory: { id: 2, name: 'Mesas' },
    tags: [{ id: 5, name: 'Popular' }],
    stock: { id: 'stock-9', buenEstado: 50, deteriorado: 0, roto: 0, destruido: 0 },
  },
  10: {
    id: '10',
    sku: 'MESA-RECT-001',
    code: 'MX-240',
    name: 'Mesa Rectangular 2.40m',
    height: 75, width: 90, length: 240,
    weight: 20.0,
    cmb: 0.40,
    pax: 12,
    radio: null, radioUnit: 'cm',
    enabled: true,
    deleted: false,
    picture: '/images/products/mesa-rectangular.png',
    adminOnly: true,
    productInfo: '<p>Mesa rectangular de 2.40m. Capacidad para 12 personas. Ideal para banquetes y cenas formales.</p>',
    galleryPictures: ['/images/products/mesa-rectangular.png'],
    galleryPictureBlobSignedIds: ['blob-sign-10a'],
    galleryPictureDescriptions: ['Vista frontal'],
    productCharacteristics: [],
    productCategory: { id: 2, name: 'Mesas' },
    tags: [{ id: 1, name: 'Premium' }],
    stock: { id: 'stock-10', buenEstado: 30, deteriorado: 0, roto: 0, destruido: 0 },
  },
}

const ACTIVE_PRICE_LIST = {
  id: 1,
  name: 'Febrero',
  startDate: '2026-02-01',
  endDate: '2026-02-28',
  priceListItems: [
    { id: 1, product: { id: 1 }, price: { value: 6900 } },
    { id: 2, product: { id: 2 }, price: { value: 6900 } },
    { id: 3, product: { id: 3 }, price: { value: 7200 } },
    { id: 4, product: { id: 4 }, price: { value: 6900 } },
    { id: 5, product: { id: 5 }, price: { value: 8500 } },
    { id: 6, product: { id: 6 }, price: { value: 7800 } },
    { id: 7, product: { id: 7 }, price: { value: 7800 } },
    { id: 8, product: { id: 8 }, price: { value: 7500 } },
    { id: 9, product: { id: 9 }, price: { value: 15000 } },
    { id: 10, product: { id: 10 }, price: { value: 18000 } },
  ],
}

const MOCK_CATEGORIES = [
  'Alfombras', 'Armchair', 'Banquetas', 'Barras de tragos', 'Butacas',
  'Calefaccion', 'Camarines', 'Centros de mesa', 'Cielo de estrellas',
  'Decoración', 'Escritorios',
]

// ---- Sub-components ----

function SortableThumb({ id, src, index, isSelected, isFirst, onClick }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id,
    transition: { duration: 150, easing: 'cubic-bezier(0.25, 1, 0.5, 1)' },
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`image-manager__thumb${isSelected ? ' image-manager__thumb--selected' : ''}${isFirst ? ' image-manager__thumb--main' : ''}`}
      onClick={onClick}
    >
      <button
        type="button"
        className="image-manager__grip"
        {...attributes}
        {...listeners}
        onClick={(e) => e.stopPropagation()}
      >
        <GripVertical size={12} />
      </button>
      {src ? (
        <img src={src} alt={`Imagen ${index + 1}`} draggable={false} />
      ) : (
        <ImageIcon size={20} strokeWidth={1.5} />
      )}
      {isFirst && <span className="image-manager__badge">Principal</span>}
    </div>
  )
}

function ImageManagerModal({ isOpen, onClose, images, onChange, nextIdRef }) {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [prevOpen, setPrevOpen] = useState(false)
  const [activeId, setActiveId] = useState(null)

  if (isOpen && !prevOpen) {
    setSelectedIndex(0)
  }
  if (isOpen !== prevOpen) {
    setPrevOpen(isOpen)
  }

  const itemIds = images.map((img) => img.id)
  const selectedItem = images[selectedIndex] || null

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const handleDragStart = (event) => {
    setActiveId(event.active.id)
  }

  const handleDragEnd = (event) => {
    const { active, over } = event
    setActiveId(null)
    if (active.id !== over?.id) {
      const oldIndex = itemIds.indexOf(active.id)
      const newIndex = itemIds.indexOf(over.id)
      onChange(arrayMove(images, oldIndex, newIndex))
      if (selectedIndex === oldIndex) {
        setSelectedIndex(newIndex)
      } else if (selectedIndex === newIndex) {
        setSelectedIndex(oldIndex)
      }
    }
  }

  const handleDragCancel = () => {
    setActiveId(null)
  }

  const handleDelete = () => {
    if (images.length <= 1) return
    const next = images.filter((_, i) => i !== selectedIndex)
    onChange(next)
    setSelectedIndex(Math.min(selectedIndex, next.length - 1))
  }

  const handleAdd = () => {
    const placeholders = [
      '/images/products/silla-tiffany-negra.png',
      '/images/products/silla-tiffany-bronce.png',
      '/images/products/silla-crossback.png',
      '/images/products/mesa-redonda.png',
    ]
    const src = placeholders[images.length % placeholders.length]
    const id = nextIdRef.current++
    const next = [...images, { id, src, blobSignedId: null }]
    onChange(next)
    setSelectedIndex(next.length - 1)
  }

  const activeItem = activeId ? images.find((img) => img.id === activeId) : null

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="md">
      <Modal.Header>
        <Modal.Title>Imágenes del producto</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <div className="image-manager">
          <div className="image-manager__preview">
            {selectedItem?.src ? (
              <img src={selectedItem.src} alt="Vista previa" />
            ) : (
              <span className="image-manager__placeholder">
                <ImageIcon size={48} strokeWidth={1} />
                Sin imagen
              </span>
            )}
          </div>

          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDragCancel={handleDragCancel}
            modifiers={[restrictToParentElement]}
          >
            <SortableContext items={itemIds} strategy={horizontalListSortingStrategy}>
              <div className="image-manager__strip">
                {images.map((img, index) => (
                  <SortableThumb
                    key={img.id}
                    id={img.id}
                    src={img.src}
                    index={index}
                    isSelected={index === selectedIndex}
                    isFirst={index === 0}
                    onClick={() => setSelectedIndex(index)}
                  />
                ))}
                <button className="image-manager__thumb image-manager__thumb--add" onClick={handleAdd}>
                  <Plus size={20} />
                </button>
              </div>
            </SortableContext>
            <DragOverlay dropAnimation={{ duration: 200, easing: 'cubic-bezier(0.18, 0.67, 0.6, 1.22)' }}>
              {activeItem ? (
                <div className="image-manager__thumb image-manager__thumb--overlay">
                  <img src={activeItem.src} alt="Arrastrando" draggable={false} />
                </div>
              ) : null}
            </DragOverlay>
          </DndContext>

          <div className="image-manager__controls">
            <p className="image-manager__hint">
              Arrastrá las imágenes para reordenar. La primera es la principal.
            </p>
            <Button
              variant="outlined"
              color="error"
              size="sm"
              icon={Trash2}
              disabled={images.length <= 1}
              onClick={handleDelete}
            >
              Eliminar
            </Button>
          </div>
        </div>
      </Modal.Body>
    </Modal>
  )
}

function ProductIdentityCard({ mainImage, selectedThumbIndex, category, images, productName, editMode, adminOnly, onAdminOnlyChange, children, onCategoryChange, onManageCategories, onImageClick, onThumbClick, onDelete, onEnterEditMode, onCancelEditMode, onSave, onNameChange, tag, onToggleTag, onClearTag, onManageTags }) {
  const { isAdmin } = useAuth()
  const categoryLabel = CATEGORIES.find(c => c.value === category)?.label || 'Sin categoría'

  return (
    <Card padding={false}>
      <Card.Body className="product-detail__identity-body">
        <div className="product-detail__identity-layout">
          {/* Left: Image */}
          <div className="product-detail__image-column">
            <div className="product-detail__main-image" onClick={onImageClick}>
              <img
                src={mainImage}
                alt={productName}
                onError={(e) => { e.target.style.display = 'none' }}
              />
            </div>
            {images.length > 1 && (
              <div className="product-detail__thumb-strip">
                {images.slice(0, 4).map((img, index) => (
                  <button
                    key={img.id}
                    className={`product-detail__thumb${index === selectedThumbIndex ? ' product-detail__thumb--active' : ''}`}
                    onClick={() => onThumbClick(index)}
                  >
                    <img src={img.src} alt={`Vista ${index + 1}`} />
                  </button>
                ))}
                {images.length > 4 && (
                  <button className="product-detail__thumb product-detail__thumb--more" onClick={onImageClick}>
                    +{images.length - 4}
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Right: Content */}
          <div className="product-detail__info-column">
            <div className="product-detail__name-row">
              {editMode ? (
                <Input
                  value={productName}
                  onChange={(e) => onNameChange(e.target.value)}
                  className="product-detail__name-input"
                />
              ) : (
                <h2
                  className={`product-detail__name${isAdmin ? ' product-detail__name--editable' : ''}${adminOnly ? ' product-detail__name--admin-only' : ''}`}
                  onClick={isAdmin ? onEnterEditMode : undefined}
                >
                  {adminOnly && <Lock size={18} className="product-detail__admin-lock" />}
                  {productName}
                </h2>
              )}
              <TagsSection
                items={tag ? [tag] : []}
                editMode={editMode}
                onToggleTag={onToggleTag}
                onClearTag={onClearTag}
                onManageTags={onManageTags}
                onEnterEditMode={isAdmin && !editMode ? onEnterEditMode : undefined}
              />
            </div>

            {isAdmin && editMode && (
              <label className="product-detail__admin-only-toggle">
                <input
                  type="checkbox"
                  checked={adminOnly}
                  onChange={(e) => onAdminOnlyChange(e.target.checked)}
                  className="product-detail__admin-only-input"
                />
                <span className="product-detail__admin-only-slider" />
                <Lock size={14} className={adminOnly ? '' : 'product-detail__admin-only-icon--off'} />
                <span>Solo admin</span>
              </label>
            )}

            {editMode ? (
              <div className="product-detail__category-row">
                <Select
                  value={category}
                  onChange={onCategoryChange}
                  options={CATEGORIES}
                  className="product-detail__category-select"
                />
                <Button variant="outlined" color="neutral" size="md" icon={Settings2} onClick={onManageCategories} />
              </div>
            ) : (
              <span
                className={`product-detail__category-text${isAdmin ? ' product-detail__category-text--editable' : ''}`}
                onClick={isAdmin ? onEnterEditMode : undefined}
              >
                {categoryLabel}
              </span>
            )}

            <div className="product-detail__detail-sections">
              {children}
            </div>

            {isAdmin && (
              <div className="product-detail__edit-actions">
                {editMode ? (
                  <>
                    <Button variant="outlined" color="error" size="md" icon={Trash2} onClick={onDelete}>
                      Eliminar
                    </Button>
                    <div className="product-detail__edit-actions-right">
                      <Button variant="outlined" color="secondary" size="md" onClick={onCancelEditMode}>
                        Cancelar
                      </Button>
                      <Button variant="filled" color="primary" size="md" onClick={onSave}>
                        Guardar
                      </Button>
                    </div>
                  </>
                ) : (
                  <Button variant="outlined" color="primary" size="md" icon={Pencil} onClick={onEnterEditMode}>
                    Editar
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      </Card.Body>
    </Card>
  )
}

function CharacteristicsSection({ items, editMode, onChipClick, onAdd, onEnterEditMode }) {
  return (
    <div className="product-detail__section">
      <h3 className="product-detail__section-title">Características</h3>
      <div
        className={`product-detail__chips${!editMode && onEnterEditMode ? ' product-detail__chips--clickable' : ''}`}
        onClick={!editMode ? onEnterEditMode : undefined}
      >
        {items.map((item, index) => (
          editMode ? (
            <button
              key={item.id}
              className="product-detail__chip product-detail__chip--editable"
              onClick={(e) => { e.stopPropagation(); onChipClick(index) }}
            >
              {item.name}
            </button>
          ) : (
            <span key={item.id} className="product-detail__chip">
              {item.name}
            </span>
          )
        ))}
        {editMode && (
          <button className="product-detail__chip product-detail__chip--add" onClick={(e) => { e.stopPropagation(); onAdd() }}>
            <Plus size={14} />
            Agregar características
          </button>
        )}
      </div>
    </div>
  )
}

function TagsSection({ items, editMode, onToggleTag, onClearTag, onManageTags, onEnterEditMode }) {
  const [showDropdown, setShowDropdown] = useState(false)
  const dropdownRef = useRef(null)
  useClickOutside(dropdownRef, () => setShowDropdown(false))

  const appliedIds = new Set(items.map((t) => t.id))

  return (
    <div className="product-detail__tag-inline">
      {items.map((tag) => (
        <span
          key={tag.id}
          className={`product-detail__chip product-detail__chip--tag${editMode || onEnterEditMode ? ' product-detail__chip--editable' : ''}`}
          onClick={(e) => { e.stopPropagation(); editMode ? setShowDropdown(!showDropdown) : onEnterEditMode?.() }}
        >
          {tag.name}
        </span>
      ))}
      {editMode && items.length === 0 && (
        <button
          className="product-detail__chip product-detail__chip--add"
          onClick={(e) => { e.stopPropagation(); setShowDropdown(!showDropdown) }}
        >
          <Plus size={14} />
          Agregar tag
        </button>
      )}

      {editMode && showDropdown && (
        <div className="product-detail__tag-dropdown" ref={dropdownRef}>
          <button
            className={`product-detail__tag-option${items.length === 0 ? ' product-detail__tag-option--active' : ''}`}
            onClick={() => { onClearTag(); setShowDropdown(false) }}
          >
            <span className="product-detail__tag-option-check">
              {items.length === 0 && <Check size={14} />}
            </span>
            Sin tag
          </button>
          <div className="product-detail__tag-dropdown-divider" />
          {ALL_TAGS.map((tag) => {
            const isApplied = appliedIds.has(tag.id)
            return (
              <button
                key={tag.id}
                className={`product-detail__tag-option${isApplied ? ' product-detail__tag-option--active' : ''}`}
                onClick={() => { onToggleTag(tag); setShowDropdown(false) }}
              >
                <span className="product-detail__tag-option-check">
                  {isApplied && <Check size={14} />}
                </span>
                {tag.name}
              </button>
            )
          })}
          <div className="product-detail__tag-dropdown-divider" />
          <button className="product-detail__tag-dropdown-manage" onClick={() => { setShowDropdown(false); onManageTags() }}>
            <Settings2 size={14} />
            Gestionar tags
          </button>
        </div>
      )}
    </div>
  )
}

function CharacteristicModal({ isOpen, onClose, value, onSave, onDelete }) {
  const [name, setName] = useState(value)

  useEffect(() => {
    setName(value)
  }, [value])

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="sm">
      <Modal.Header>
        <Modal.Title>{value ? 'Editar característica' : 'Nueva característica'}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Input
          label="Nombre"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nombre de la característica"
        />
      </Modal.Body>
      <Modal.Footer align={value ? 'between' : 'right'}>
        {value && (
          <Button variant="outlined" color="error" size="md" icon={Trash2} onClick={onDelete}>
            Eliminar
          </Button>
        )}
        <div style={{ display: 'flex', gap: '12px' }}>
          <Button variant="outlined" color="secondary" size="md" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            variant="filled"
            color="primary"
            size="md"
            onClick={() => onSave(name)}
            disabled={!name.trim()}
          >
            Guardar
          </Button>
        </div>
      </Modal.Footer>
    </Modal>
  )
}

function PriceSection({ productId }) {
  const item = ACTIVE_PRICE_LIST.priceListItems.find(
    (i) => i.product.id === Number(productId)
  )
  if (!item) return null

  return (
    <div className="product-detail__price-block">
      <span className="product-detail__price-label">Lista {ACTIVE_PRICE_LIST.name}</span>
      <span className="product-detail__price-value">{formatPrice(item.price.value)}</span>
    </div>
  )
}

function DescriptionSection({ html, onEnterEditMode }) {
  return (
    <div
      className={`product-detail__section${onEnterEditMode ? ' product-detail__section--clickable' : ''}`}
      onClick={onEnterEditMode}
    >
      <h3 className="product-detail__section-title">Descripción</h3>
      {html ? (
        <div
          className="product-detail__description"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      ) : (
        <p className="product-detail__description product-detail__description--empty">
          Sin descripción
        </p>
      )}
    </div>
  )
}

function DimensionsSection({ dimensions, onChange, editMode, onEnterEditMode }) {
  // Diámetro is a UI convenience field: diámetro = radio * 2
  // When porting to real backend, convert back: radio = diámetro / 2
  const fields = [
    { key: 'alto', label: 'Alto (cm)', placeholder: 'Alto' },
    { key: 'ancho', label: 'Ancho (cm)', placeholder: 'Ancho' },
    { key: 'largo', label: 'Largo (cm)', placeholder: 'Largo' },
    { key: 'cmb', label: 'CMB', placeholder: 'CMB' },
    { key: 'diametro', label: 'Diámetro (cm)', placeholder: 'Diámetro' },
    { key: 'pax', label: 'Pax', placeholder: 'Pax' },
  ]

  return (
    <div
      className={`product-detail__section${!editMode && onEnterEditMode ? ' product-detail__section--clickable' : ''}`}
      onClick={!editMode ? onEnterEditMode : undefined}
    >
      <h3 className="product-detail__section-title">Especificaciones físicas</h3>
      <div className="product-detail__dimensions">
        {fields.map((field) => (
          <div key={field.key} className="product-detail__dimension-row">
            <span className="product-detail__dimension-label">{field.label}</span>
            <Input
              variant="inline"
              value={dimensions[field.key]}
              placeholder={field.placeholder}
              onChange={(e) => onChange(field.key, e.target.value)}
              className="product-detail__dimension-input"
              disabled={!editMode}
            />
          </div>
        ))}
      </div>
    </div>
  )
}

function StockBar({ stock, editMode, onTransfer, onAddStock, onRemoveStock }) {
  const total = stock.buenEstado + stock.deteriorado + stock.roto + stock.destruido
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef(null)

  const stateBadges = [
    { key: 'buenEstado', label: 'Buen estado', value: stock.buenEstado, variant: 'success' },
    { key: 'deteriorado', label: 'Deteriorado', value: stock.deteriorado, variant: 'warning' },
    { key: 'roto', label: 'Roto', value: stock.roto, variant: 'neutral' },
    { key: 'destruido', label: 'Destruido', value: stock.destruido, variant: 'error' },
  ]

  useClickOutside(dropdownRef, () => setDropdownOpen(false), dropdownOpen)

  const handleAction = (action) => {
    setDropdownOpen(false)
    action()
  }

  return (
    <div className="product-detail__stock-bar">
      <div className="product-detail__stock-badges">
        {stateBadges.map((badge) => (
          editMode ? (
            <button
              key={badge.key}
              className={`product-detail__stock-badge product-detail__stock-badge--${badge.variant} product-detail__stock-badge--clickable`}
              onClick={() => onTransfer(badge.key)}
            >
              {badge.label}: {formatNumber(badge.value)}
            </button>
          ) : (
            <span
              key={badge.key}
              className={`product-detail__stock-badge product-detail__stock-badge--${badge.variant}`}
            >
              {badge.label}: {formatNumber(badge.value)}
            </span>
          )
        ))}
        {editMode ? (
          <div className="product-detail__stock-global" ref={dropdownRef}>
            <button
              className="product-detail__stock-badge product-detail__stock-badge--primary product-detail__stock-badge--clickable"
              onClick={() => setDropdownOpen((prev) => !prev)}
            >
              Stock global: {formatNumber(total)}
            </button>
            {dropdownOpen && (
              <div className="product-detail__stock-dropdown">
                <button className="product-detail__stock-dropdown-item" onClick={() => handleAction(onAddStock)}>
                  <PackagePlus size={16} />
                  Agregar stock
                </button>
                <button className="product-detail__stock-dropdown-item" onClick={() => handleAction(onRemoveStock)}>
                  <PackageMinus size={16} />
                  Quitar stock
                </button>
                <button className="product-detail__stock-dropdown-item" onClick={() => handleAction(() => onTransfer(''))}>
                  <ArrowLeftRight size={16} />
                  Cambiar estado
                </button>
              </div>
            )}
          </div>
        ) : (
          <span className="product-detail__stock-badge product-detail__stock-badge--primary">
            Stock global: {formatNumber(total)}
          </span>
        )}
      </div>
    </div>
  )
}

const STOCK_STATES = [
  { value: 'buenEstado', label: 'Buen estado' },
  { value: 'deteriorado', label: 'Deteriorado' },
  { value: 'roto', label: 'Roto' },
  { value: 'destruido', label: 'Destruido' },
]

function StockModal({ isOpen, onClose, mode, onAccept }) {
  const [cantidad, setCantidad] = useState('')
  const [estado, setEstado] = useState('')

  useEffect(() => {
    if (isOpen) {
      setCantidad('')
      setEstado('')
    }
  }, [isOpen])

  const title = mode === 'add' ? 'Agregar stock' : 'Quitar stock'

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="sm">
      <Modal.Header>
        <Modal.Title>{title}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <div className="transfer-modal__content">
          <Input
            label="Cantidad"
            type="number"
            placeholder={mode === 'add' ? 'Cantidad a agregar' : 'Cantidad a quitar'}
            value={cantidad}
            onChange={(e) => setCantidad(e.target.value)}
          />
          <Select
            label="Estado"
            placeholder="Estado"
            value={estado}
            onChange={(e) => setEstado(e.target.value)}
            options={STOCK_STATES}
          />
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
          onClick={onAccept}
          disabled={!cantidad || !estado}
        >
          Aceptar
        </Button>
      </Modal.Footer>
    </Modal>
  )
}

function TransferModal({ isOpen, onClose, fromState, onAccept }) {
  const [cantidad, setCantidad] = useState('')
  const [desde, setDesde] = useState(fromState || '')
  const [hacia, setHacia] = useState('')

  useEffect(() => {
    if (isOpen) {
      setCantidad('')
      setDesde(fromState || '')
      setHacia('')
    }
  }, [isOpen, fromState])

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="sm">
      <Modal.Header>
        <Modal.Title>Transferir</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <div className="transfer-modal__content">
          <Input
            label="Cantidad"
            type="number"
            placeholder="Cantidad a transferir"
            value={cantidad}
            onChange={(e) => setCantidad(e.target.value)}
          />
          <Select
            label="Transferir desde"
            placeholder="Estado"
            value={desde}
            onChange={(e) => setDesde(e.target.value)}
            options={STOCK_STATES}
          />
          <Select
            label="Hacia"
            placeholder="Estado"
            value={hacia}
            onChange={(e) => setHacia(e.target.value)}
            options={STOCK_STATES.filter((s) => s.value !== desde)}
          />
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
          onClick={onAccept}
          disabled={!cantidad || !desde || !hacia}
        >
          Aceptar
        </Button>
      </Modal.Footer>
    </Modal>
  )
}

function AvailabilityModal({ isOpen, onClose, productName, totalStock }) {
  const today = new Date()
  const toDateString = (date) => {
    const y = date.getFullYear()
    const m = String(date.getMonth() + 1).padStart(2, '0')
    const d = String(date.getDate()).padStart(2, '0')
    return `${y}-${m}-${d}`
  }
  const formatDateDisplay = (date) => {
    const d = String(date.getDate()).padStart(2, '0')
    const m = String(date.getMonth() + 1).padStart(2, '0')
    const y = date.getFullYear()
    return `${d}/${m}/${y}`
  }

  const [eventDate, setEventDate] = useState(toDateString(today))
  const [results, setResults] = useState(null)

  useEffect(() => {
    if (!isOpen) {
      setResults(null)
      setEventDate(toDateString(today))
    }
  }, [isOpen])

  const handleConsult = () => {
    const base = new Date(eventDate + 'T00:00:00')
    const rows = []
    for (let i = 0; i < 5; i++) {
      const d = new Date(base)
      d.setDate(d.getDate() + i)
      rows.push({ date: formatDateDisplay(d), stock: totalStock })
    }
    setResults(rows)
  }

  const tableColumns = [
    { key: 'date', header: 'Fecha', align: 'center' },
    { key: 'stock', header: 'Stock Disponible', align: 'center' },
  ]

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="sm" showCloseButton={false}>
      <Modal.Header>
        <Modal.Title>Consultar disponibilidad de stock: {productName}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <div className="availability-modal__content">
          <Input
            label="Fecha de evento"
            type="date"
            value={eventDate}
            onChange={(e) => {
              setEventDate(e.target.value)
              setResults(null)
            }}
          />
          <span className="availability-modal__hint">
            Máximo 5 días desde la fecha de evento
          </span>

          {results && (
            <div className="availability-modal__results">
              <h4 className="availability-modal__results-title">Resultados:</h4>
              <Table
                columns={tableColumns}
                data={results}
                keyField="date"
              />
            </div>
          )}
        </div>
      </Modal.Body>
      <Modal.Footer align="between">
        <Button variant="text" color="secondary" size="md" onClick={onClose}>
          Cerrar
        </Button>
        <Button variant="filled" color="primary" size="md" onClick={handleConsult}>
          Consultar disponibilidad
        </Button>
      </Modal.Footer>
    </Modal>
  )
}

// ---- Main Component ----

function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAdmin, isEmployee } = useAuth()
  const toast = useToast()
  const product = PRODUCTS_DB[id]

  const [editMode, setEditMode] = useState(false)
  const [productName, setProductName] = useState(product?.name || '')
  const [category, setCategory] = useState(product?.productCategory?.id || '')
  const [showCategoriesModal, setShowCategoriesModal] = useState(false)
  const [characteristics, setCharacteristics] = useState(product?.productCharacteristics || [])
  const [editingCharIndex, setEditingCharIndex] = useState(null)
  const [showCharModal, setShowCharModal] = useState(false)
  const [dimensions, setDimensions] = useState(() => {
    if (!product) return { alto: '', ancho: '', largo: '', cmb: '', pax: '', diametro: '' }
    return {
      alto: product.height != null ? String(product.height) : '',
      ancho: product.width != null ? String(product.width) : '',
      largo: product.length != null ? String(product.length) : '',
      cmb: product.cmb != null ? String(product.cmb) : '',
      pax: product.pax != null ? String(product.pax) : '',
      diametro: product.radio != null ? String(product.radio * 2) : '',
    }
  })
  const nextImageId = useRef(100)
  const [images, setImages] = useState(() => {
    if (!product) return []
    return product.galleryPictures.map((src, i) => ({
      id: i,
      src,
      blobSignedId: product.galleryPictureBlobSignedIds?.[i] || null,
    }))
  })
  const [selectedThumbIndex, setSelectedThumbIndex] = useState(0)
  const [showImageModal, setShowImageModal] = useState(false)
  const [showAvailabilityModal, setShowAvailabilityModal] = useState(false)
  const [showTransferModal, setShowTransferModal] = useState(false)
  const [transferFromState, setTransferFromState] = useState('')
  const [showStockModal, setShowStockModal] = useState(false)
  const [stockModalMode, setStockModalMode] = useState('add')
  const [adminOnly, setAdminOnly] = useState(product?.adminOnly || false)
  const [tags, setTags] = useState(product?.tags || [])
  const [showTagsModal, setShowTagsModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)

  if (!product) {
    return (
      <div className="product-detail">
        <p>Producto no encontrado</p>
      </div>
    )
  }

  const handleDimensionChange = (key, value) => {
    setDimensions((prev) => ({ ...prev, [key]: value }))
  }

  const handleEnterEditMode = () => setEditMode(true)

  const handleCancelEditMode = () => {
    setEditMode(false)
    setProductName(product.name)
    setCategory(product.productCategory?.id || '')
    setCharacteristics(product.productCharacteristics || [])
    setAdminOnly(product.adminOnly || false)
    setTags(product.tags || [])
    setDimensions({
      alto: product.height != null ? String(product.height) : '',
      ancho: product.width != null ? String(product.width) : '',
      largo: product.length != null ? String(product.length) : '',
      cmb: product.cmb != null ? String(product.cmb) : '',
      pax: product.pax != null ? String(product.pax) : '',
      diametro: product.radio != null ? String(product.radio * 2) : '',
    })
  }

  const handleSave = () => {
    setEditMode(false)
    toast.success('Producto guardado correctamente')
  }

  const enterEditMode = isAdmin && !editMode ? handleEnterEditMode : undefined

  const mainImage = images[selectedThumbIndex]?.src || product.picture

  return (
    <div className={`product-detail${isAdmin ? ' product-detail--with-stockbar' : ''}`}>
      {/* Top Bar */}
      <div className="product-detail__top-bar">
        <BackButton to="/productos" />
        <Button variant="filled" color="secondary" size="md" icon={CalendarSearch} onClick={() => setShowAvailabilityModal(true)}>
          Consultar disponibilidad
        </Button>
      </div>

      {/* Single Card */}
      <ProductIdentityCard
        mainImage={mainImage}
        selectedThumbIndex={selectedThumbIndex}
        category={category}
        images={images}
        productName={productName}
        editMode={editMode}
        adminOnly={adminOnly}
        onAdminOnlyChange={setAdminOnly}
        onCategoryChange={(e) => setCategory(e.target.value)}
        onManageCategories={() => setShowCategoriesModal(true)}
        onImageClick={() => setShowImageModal(true)}
        onThumbClick={(index) => setSelectedThumbIndex(index)}
        onDelete={() => setShowDeleteModal(true)}
        onEnterEditMode={handleEnterEditMode}
        onCancelEditMode={handleCancelEditMode}
        onSave={handleSave}
        onNameChange={setProductName}
        tag={tags[0] || null}
        onToggleTag={(tag) => {
          setTags((prev) =>
            prev.some((t) => t.id === tag.id) ? [] : [tag]
          )
        }}
        onClearTag={() => setTags([])}
        onManageTags={() => setShowTagsModal(true)}
      >
        {!isEmployee && <PriceSection productId={product.id} />}

        <DescriptionSection html={product.productInfo} onEnterEditMode={enterEditMode} />

        <CharacteristicsSection
          items={characteristics}
          editMode={editMode}
          onChipClick={(index) => {
            setEditingCharIndex(index)
            setShowCharModal(true)
          }}
          onAdd={() => {
            setEditingCharIndex(null)
            setShowCharModal(true)
          }}
          onEnterEditMode={enterEditMode}
        />

        <DimensionsSection
          dimensions={dimensions}
          onChange={handleDimensionChange}
          editMode={editMode}
          onEnterEditMode={enterEditMode}
        />
      </ProductIdentityCard>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={() => {
          setShowDeleteModal(false)
          toast.success('Producto eliminado correctamente')
          navigate('/productos')
        }}
        message={<p>¿Estás seguro de que deseas eliminar <strong>{product.name}</strong>? Esta acción no se puede deshacer.</p>}
      />

      {/* Image Manager Modal */}
      <ImageManagerModal
        isOpen={showImageModal}
        onClose={() => setShowImageModal(false)}
        images={images}
        onChange={setImages}
        nextIdRef={nextImageId}
      />

      {/* Categories Modal */}
      <CategoriesModal
        isOpen={showCategoriesModal}
        onClose={() => setShowCategoriesModal(false)}
        initialCategories={MOCK_CATEGORIES}
        onSave={() => {}}
      />

      {/* Tags Modal */}
      <CategoriesModal
        isOpen={showTagsModal}
        onClose={() => setShowTagsModal(false)}
        title="Gestionar tags"
        itemLabel="tag"
        initialItems={ALL_TAGS}
        onSave={() => {}}
      />

      {/* Characteristic Edit Modal */}
      <CharacteristicModal
        isOpen={showCharModal}
        onClose={() => setShowCharModal(false)}
        value={editingCharIndex !== null ? characteristics[editingCharIndex]?.name || '' : ''}
        onSave={(name) => {
          if (editingCharIndex !== null) {
            setCharacteristics((prev) => prev.map((c, i) => (i === editingCharIndex ? { ...c, name } : c)))
            toast.success('Característica actualizada')
          } else {
            const newId = Math.max(0, ...characteristics.map((c) => c.id)) + 1
            setCharacteristics((prev) => [...prev, { id: newId, name }])
            toast.success('Característica agregada')
          }
          setShowCharModal(false)
        }}
        onDelete={() => {
          setCharacteristics((prev) => prev.filter((_, i) => i !== editingCharIndex))
          setShowCharModal(false)
          toast.success('Característica eliminada')
        }}
      />

      {/* Availability Modal */}
      <AvailabilityModal
        isOpen={showAvailabilityModal}
        onClose={() => setShowAvailabilityModal(false)}
        productName={product.name}
        totalStock={product.stock.buenEstado}
      />

      {/* Transfer Modal */}
      <TransferModal
        isOpen={showTransferModal}
        onClose={() => setShowTransferModal(false)}
        fromState={transferFromState}
        onAccept={() => {
          setShowTransferModal(false)
          toast.success('Estado de stock transferido correctamente')
        }}
      />

      {/* Stock Add/Remove Modal */}
      <StockModal
        isOpen={showStockModal}
        onClose={() => setShowStockModal(false)}
        mode={stockModalMode}
        onAccept={() => {
          setShowStockModal(false)
          toast.success(stockModalMode === 'add' ? 'Stock agregado correctamente' : 'Stock removido correctamente')
        }}
      />

      {/* Stock Bottom Bar — Admin only */}
      {isAdmin && (
        <StockBar
          stock={product.stock}
          editMode={editMode}
          onTransfer={(stateKey) => {
            setTransferFromState(stateKey)
            setShowTransferModal(true)
          }}
          onAddStock={() => {
            setStockModalMode('add')
            setShowStockModal(true)
          }}
          onRemoveStock={() => {
            setStockModalMode('remove')
            setShowStockModal(true)
          }}
        />
      )}
    </div>
  )
}

export default ProductDetail
