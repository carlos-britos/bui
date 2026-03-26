import { useState, useRef } from 'react'
import { Armchair, Plus, Search, Mail, ArrowRight, ShoppingCart, Calendar, AlertTriangle, Info, PackageSearch, CalendarSearch, WalletCards, UserSearch, DollarSign, CheckCircle } from 'lucide-react'
import BackButton from '@/components/ui/BackButton/BackButton'
import Button from '@/components/ui/Button/Button'
import Card from '@/components/ui/Card/Card'
import DataRow from '@/components/ui/DataRow/DataRow'
import Fab from '@/components/ui/Fab/Fab'
import Input from '@/components/ui/Input/Input'
import Select from '@/components/ui/Select/Select'
import Modal from '@/components/ui/Modal/Modal'
import Table from '@/components/ui/Table/Table'
import Datepicker from '@/components/ui/Datepicker/Datepicker'
import FilterToolbar from '@/components/ui/FilterToolbar/FilterToolbar'
import SectionHeader from '@/components/layout/SectionHeader/SectionHeader'
import EmptyState from '@/components/ui/EmptyState/EmptyState'
import StatusBadge from '@/components/ui/StatusBadge/StatusBadge'
import ConfirmModal from '@/components/ui/ConfirmModal/ConfirmModal'
import CategoriesModal from '@/components/ui/CategoriesModal/CategoriesModal'
import Tooltip from '@/components/ui/Tooltip/Tooltip'
import { useToast } from '@/hooks/useToast'
import { formatPrice, formatDate } from '@/utils/formatters'
import { useClickOutside } from '@/hooks/useClickOutside'
import { useListFilters } from '@/hooks/useListFilters'
import { useFormWithReset } from '@/hooks/useFormWithReset'
import useTableSort from '@/hooks/useTableSort'

const colorPalettes = {
  primary: {
    name: 'Primary',
    colors: [
      { shade: '50', value: '#FFFBEB' },
      { shade: '100', value: '#FFEFD6' },
      { shade: '200', value: '#FFDF9F' },
      { shade: '300', value: '#FFD066' },
      { shade: '400', value: '#F4C23D' },
      { shade: '500', value: '#ECC843' },
      { shade: '600', value: '#DAA212' },
      { shade: '700', value: '#BA8800' },
      { shade: '800', value: '#997000' },
      { shade: '900', value: '#7A5900' },
    ],
  },
  secondary: {
    name: 'Secondary',
    colors: [
      { shade: '50', value: '#F7F6F5' },
      { shade: '100', value: '#EFEEEB' },
      { shade: '200', value: '#DFDBD5' },
      { shade: '300', value: '#C6BFB5' },
      { shade: '400', value: '#A89D8F' },
      { shade: '500', value: '#3D362D' },
      { shade: '600', value: '#352E27' },
      { shade: '700', value: '#2C2721' },
      { shade: '800', value: '#241F1B' },
      { shade: '900', value: '#1D1A16' },
    ],
  },
  neutral: {
    name: 'Neutral',
    colors: [
      { shade: '50', value: '#F6F4F8' },
      { shade: '100', value: '#EDE9F0' },
      { shade: '200', value: '#DCD7E4' },
      { shade: '300', value: '#C7C2D1' },
      { shade: '400', value: '#B2ADBD' },
      { shade: '500', value: '#9E99AA' },
      { shade: '600', value: '#7F7A8A' },
      { shade: '700', value: '#5E5A67' },
      { shade: '800', value: '#474350' },
      { shade: '900', value: '#2E2B33' },
    ],
  },
  success: {
    name: 'Success',
    colors: [
      { shade: '50', value: '#F0FDF4' },
      { shade: '100', value: '#DCFCE7' },
      { shade: '200', value: '#BBF7D0' },
      { shade: '300', value: '#86EFAC' },
      { shade: '400', value: '#4ADE80' },
      { shade: '500', value: '#22C55E' },
      { shade: '600', value: '#16A34A' },
      { shade: '700', value: '#15803D' },
      { shade: '800', value: '#166534' },
      { shade: '900', value: '#14532D' },
    ],
  },
  warning: {
    name: 'Warning',
    colors: [
      { shade: '50', value: '#FFF8E1' },
      { shade: '100', value: '#FFECB3' },
      { shade: '200', value: '#FFE082' },
      { shade: '300', value: '#FFD54F' },
      { shade: '400', value: '#FFC233' },
      { shade: '500', value: '#FFA800' },
      { shade: '600', value: '#E69500' },
      { shade: '700', value: '#CC8400' },
      { shade: '800', value: '#B36F00' },
      { shade: '900', value: '#804D00' },
    ],
  },
  error: {
    name: 'Error',
    colors: [
      { shade: '50', value: '#FEF2F2' },
      { shade: '100', value: '#FEE2E2' },
      { shade: '200', value: '#FECACA' },
      { shade: '300', value: '#FCA5A5' },
      { shade: '400', value: '#F87171' },
      { shade: '500', value: '#EF4444' },
      { shade: '600', value: '#DC2626' },
      { shade: '700', value: '#B91C1C' },
      { shade: '800', value: '#991B1B' },
      { shade: '900', value: '#7F1D1D' },
    ],
  },
  info: {
    name: 'Info',
    colors: [
      { shade: '50', value: '#F0F8FF' },
      { shade: '100', value: '#E0F0FE' },
      { shade: '200', value: '#B9E2FE' },
      { shade: '500', value: '#0C98EB' },
      { shade: '600', value: '#0074C2' },
      { shade: '700', value: '#015FA3' },
      { shade: '800', value: '#065186' },
    ],
  },
}

const typographyStyles = [
  { name: 'H1', className: 'ds-typo-h1', example: 'Heading 1' },
  { name: 'H2', className: 'ds-typo-h2', example: 'Heading 2' },
  { name: 'H3', className: 'ds-typo-h3', example: 'Heading 3' },
  { name: 'H4', className: 'ds-typo-h4', example: 'Heading 4' },
  { name: 'H5', className: 'ds-typo-h5', example: 'Heading 5' },
  { name: 'H6', className: 'ds-typo-h6', example: 'Heading 6' },
  { name: 'Body 1', className: 'ds-typo-body1', example: 'Este es un texto de ejemplo para body1. Se usa para contenido principal.' },
  { name: 'Body 2', className: 'ds-typo-body2', example: 'Este es un texto de ejemplo para body2. Se usa para contenido secundario.' },
  { name: 'Caption', className: 'ds-typo-caption', example: 'Este es un caption para textos pequeños.' },
  { name: 'Overline', className: 'ds-typo-overline', example: 'OVERLINE TEXT' },
  { name: 'Button', className: 'ds-typo-button', example: 'Button Text' },
  { name: 'Label', className: 'ds-typo-label', example: 'Label text' },
]

function ColorSwatch({ shade, value }) {
  const isLight = ['50', '100', '200', '300', '400', 'default'].includes(shade)

  return (
    <div className="ds-color-swatch">
      <div
        className="ds-color-swatch__preview"
        style={{ backgroundColor: value }}
      >
        <span style={{ color: isLight ? '#2E2B33' : '#FFFFFF' }}>{shade}</span>
      </div>
      <div className="ds-color-swatch__info">
        <span className="ds-color-swatch__value">{value}</span>
      </div>
    </div>
  )
}

function ColorPalette({ name, colors }) {
  return (
    <div className="ds-color-palette">
      <h3 className="ds-color-palette__name">{name}</h3>
      <div className="ds-color-palette__swatches">
        {colors.map((color) => (
          <ColorSwatch key={color.shade} shade={color.shade} value={color.value} />
        ))}
      </div>
    </div>
  )
}

function TypographyItem({ name, className, example }) {
  return (
    <div className="ds-typography-item">
      <div className="ds-typography-item__label">{name}</div>
      <div className={`ds-typography-item__example ${className}`}>{example}</div>
    </div>
  )
}

// Componente de demostración para SidebarItem
function SidebarItemDemo({ label, state, collapsed = false }) {
  const stateClass = state === 'hover' ? 'sidebar-item--hover' : state === 'active' ? 'sidebar-item--active' : ''
  const collapsedClass = collapsed ? 'sidebar-item--collapsed' : ''

  return (
    <div className={`sidebar-item ${stateClass} ${collapsedClass}`}>
      <span className="sidebar-item__icon">
        <Armchair size={20} />
      </span>
      {!collapsed && <span className="sidebar-item__label">{label}</span>}
    </div>
  )
}

function SidebarItemShowcase({ title, collapsed = false }) {
  return (
    <div className="ds-sidebar-item-showcase">
      <h4 className="ds-sidebar-item-showcase__title">{title}</h4>
      <div className="ds-sidebar-item-showcase__items">
        <div className="ds-sidebar-item-showcase__item">
          <span className="ds-sidebar-item-showcase__label">Normal</span>
          <div className="ds-sidebar-item-showcase__demo">
            <SidebarItemDemo label="Productos" state="normal" collapsed={collapsed} />
          </div>
        </div>
        <div className="ds-sidebar-item-showcase__item">
          <span className="ds-sidebar-item-showcase__label">Hover</span>
          <div className="ds-sidebar-item-showcase__demo">
            <SidebarItemDemo label="Productos" state="hover" collapsed={collapsed} />
          </div>
        </div>
        <div className="ds-sidebar-item-showcase__item">
          <span className="ds-sidebar-item-showcase__label">Active</span>
          <div className="ds-sidebar-item-showcase__demo">
            <SidebarItemDemo label="Productos" state="active" collapsed={collapsed} />
          </div>
        </div>
      </div>
    </div>
  )
}

const TABLE_DEMO_DATA = [
  { id: 1, name: 'Silla Tiffany Cristal', category: 'Sillas', stock: 250, price: '$1.200' },
  { id: 2, name: 'Mesa Redonda 1.80m', category: 'Mesas', stock: 50, price: '$3.500' },
  { id: 3, name: 'Mantel Blanco 3m', category: 'Manteles', stock: 180, price: '$800' },
  { id: 4, name: 'Plato Base Dorado', category: 'Vajilla', stock: 320, price: '$450' },
  { id: 5, name: 'Copa de Cristal', category: 'Vajilla', stock: 400, price: '$350' },
]

const TABLE_BASIC_COLUMNS = [
  { key: 'name', header: 'Producto', minWidth: '200px' },
  { key: 'category', header: 'Categoría', width: '140px' },
  { key: 'stock', header: 'Stock', width: '100px', align: 'right' },
  { key: 'price', header: 'Precio', width: '120px', align: 'right' },
]

const TABLE_SORTABLE_COLUMNS = [
  { key: 'name', header: 'Producto', sortKey: 'name', minWidth: '200px' },
  { key: 'category', header: 'Categoría', sortKey: 'category', width: '140px' },
  {
    key: 'stock',
    header: 'Stock',
    sortKey: 'stock',
    width: '100px',
    align: 'right',
    render: (value) => (
      <span style={{ fontFamily: 'Roboto, sans-serif', fontWeight: 600 }}>{value}</span>
    ),
  },
  { key: 'price', header: 'Precio', width: '120px', align: 'right' },
]

const TABLE_RENDER_COLUMNS = [
  {
    key: 'name',
    header: 'Producto',
    sortKey: 'name',
    minWidth: '200px',
    render: (value) => <strong>{value}</strong>,
  },
  {
    key: 'category',
    header: 'Categoría',
    width: '140px',
    align: 'center',
    render: (value) => (
      <span className="ds-table-demo__tag">{value}</span>
    ),
  },
  {
    key: 'stock',
    header: 'Stock',
    sortKey: 'stock',
    width: '100px',
    align: 'right',
    render: (value) => (
      <span className={`ds-table-demo__stock ${value < 100 ? 'ds-table-demo__stock--low' : ''}`}>
        {value}
      </span>
    ),
  },
  { key: 'price', header: 'Precio', width: '120px', align: 'right' },
]

function UseClickOutsideDemo() {
  const [open, setOpen] = useState(false)
  const popupRef = useRef(null)
  useClickOutside(popupRef, () => setOpen(false), open)

  return (
    <div style={{ position: 'relative', padding: '16px 0' }}>
      <Button variant="primary" size="sm" onClick={() => setOpen(true)}>
        Abrir popup
      </Button>
      {open && (
        <div
          ref={popupRef}
          style={{
            position: 'absolute',
            top: '48px',
            left: 0,
            background: 'var(--color-bg-primary)',
            border: '1px solid var(--color-border-primary)',
            borderRadius: '8px',
            padding: '16px 20px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            zIndex: 10,
          }}
        >
          <p style={{ margin: 0, fontWeight: 500 }}>Hacé click fuera de este popup para cerrarlo</p>
        </div>
      )}
    </div>
  )
}

function UseListFiltersDemo() {
  const { filters, setFilter, clearFilters, hasFilters } = useListFilters({
    searchTerm: '', selectedCategory: '',
  })
  const { searchTerm, selectedCategory } = filters

  const CATEGORIES = [
    { value: 'sillas', label: 'Sillas' },
    { value: 'mesas', label: 'Mesas' },
    { value: 'manteles', label: 'Manteles' },
  ]

  const ITEMS = [
    { name: 'Silla Tiffany', category: 'sillas' },
    { name: 'Mesa Redonda', category: 'mesas' },
    { name: 'Mantel Blanco', category: 'manteles' },
    { name: 'Silla Crossback', category: 'sillas' },
    { name: 'Mesa Rectangular', category: 'mesas' },
  ]

  const filtered = ITEMS.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = !selectedCategory || item.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
        <Input
          placeholder="Buscar..."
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
          options={CATEGORIES}
        />
        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters}>Limpiar</Button>
        )}
      </div>
      <div style={{ fontSize: '14px', color: 'var(--color-text-secondary)' }}>
        <strong>{filtered.length}</strong> resultado{filtered.length !== 1 ? 's' : ''}
        {hasFilters && <span> (filtrado)</span>}
      </div>
      <ul style={{ margin: 0, padding: '0 0 0 20px', fontSize: '14px' }}>
        {filtered.map((item) => (
          <li key={item.name}>{item.name} <span style={{ color: 'var(--color-text-tertiary)' }}>— {item.category}</span></li>
        ))}
        {filtered.length === 0 && <li style={{ color: 'var(--color-text-tertiary)' }}>Sin resultados</li>}
      </ul>
    </div>
  )
}

const MOCK_USERS = [
  { id: 1, firstName: 'Ana', lastName: 'García', email: 'ana@zisha.com' },
  { id: 2, firstName: 'Carlos', lastName: 'López', email: 'carlos@zisha.com' },
]

function UseFormWithResetDemo() {
  const [selectedUser, setSelectedUser] = useState(MOCK_USERS[0])
  const { form, setField } = useFormWithReset(selectedUser, (u) => ({
    firstName: u?.firstName || '',
    lastName: u?.lastName || '',
    email: u?.email || '',
  }))

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div>
        <p className="ds-component__note" style={{ marginBottom: '8px' }}>Seleccioná un usuario para ver cómo el form se resetea:</p>
        <div style={{ display: 'flex', gap: '8px' }}>
          {MOCK_USERS.map((u) => (
            <Button
              key={u.id}
              variant={selectedUser.id === u.id ? 'filled' : 'outlined'}
              size="sm"
              onClick={() => setSelectedUser(u)}
            >
              {u.firstName} {u.lastName}
            </Button>
          ))}
        </div>
      </div>
      <div style={{ display: 'flex', gap: '12px' }}>
        <Input label="Nombre" value={form.firstName} onChange={(e) => setField('firstName', e.target.value)} />
        <Input label="Apellido" value={form.lastName} onChange={(e) => setField('lastName', e.target.value)} />
        <Input label="Email" value={form.email} onChange={(e) => setField('email', e.target.value)} />
      </div>
      <p className="ds-component__note">
        Editá los campos y luego cambiá de usuario — el formulario se sincroniza automáticamente.
      </p>
    </div>
  )
}

function TableShowcase() {
  const { sortedItems: sortableData, sortConfig: sortableConfig, toggleSort: sortableToggle } = useTableSort(TABLE_DEMO_DATA)
  const { sortedItems: renderData, sortConfig: renderConfig, toggleSort: renderToggle } = useTableSort(TABLE_DEMO_DATA)
  const [clickedRow, setClickedRow] = useState(null)

  return (
    <div className="ds-component__stack">
      <Card className="ds-component__card--full">
        <h4 className="ds-component__subtitle">Básica</h4>
        <p className="ds-component__note">Sin ordenamiento ni interacción</p>
        <div className="ds-component__demo ds-component__demo--no-padding">
          <Table
            columns={TABLE_BASIC_COLUMNS}
            data={TABLE_DEMO_DATA}
          />
        </div>
      </Card>

      <Card className="ds-component__card--full">
        <h4 className="ds-component__subtitle">Con ordenamiento</h4>
        <p className="ds-component__note">sortConfig + onSort via useTableSort hook</p>
        <div className="ds-component__demo ds-component__demo--no-padding">
          <Table
            columns={TABLE_SORTABLE_COLUMNS}
            data={sortableData}
            sortConfig={sortableConfig}
            onSort={sortableToggle}
          />
        </div>
      </Card>

      <Card className="ds-component__card--full">
        <h4 className="ds-component__subtitle">Filas clickeables + renders custom</h4>
        <p className="ds-component__note">onRowClick + column render functions</p>
        {clickedRow && (
          <p className="ds-component__note" style={{ color: '#DAA212' }}>
            Clickeaste: {clickedRow.name}
          </p>
        )}
        <div className="ds-component__demo ds-component__demo--no-padding">
          <Table
            columns={TABLE_RENDER_COLUMNS}
            data={renderData}
            sortConfig={renderConfig}
            onSort={renderToggle}
            onRowClick={(row) => setClickedRow(row)}
          />
        </div>
      </Card>
    </div>
  )
}

const SELECT_OPTIONS = [
  { value: 'opt1', label: 'Opción 1' },
  { value: 'opt2', label: 'Opción 2' },
  { value: 'opt3', label: 'Opción 3' },
]

function DesignSystem() {
  const [inputValue, setInputValue] = useState('')
  const [selectValue, setSelectValue] = useState('')
  const [modalBasic, setModalBasic] = useState(false)
  const [modalForm, setModalForm] = useState(false)
  const [modalConfirm, setModalConfirm] = useState(false)
  const [modalSizes, setModalSizes] = useState({ xs: false, sm: false, md: false, lg: false, xl: false, full: false })
  const [confirmModalOpen, setConfirmModalOpen] = useState(false)
  const [confirmModalCustom, setConfirmModalCustom] = useState(false)
  const [categoriesModalOpen, setCategoriesModalOpen] = useState(false)
  const toast = useToast()

  return (
    <div className="page-design-system">
      <header className="ds-header">
        <h1>Design System</h1>
        <p>Documentación visual de los componentes y estilos del proyecto.</p>
      </header>

      {/* Sección Colores */}
      <section className="ds-section" id="colors">
        <div className="ds-section__header">
          <h2 className="ds-section__title">Colores</h2>
          <p className="ds-section__description">
            Paletas de colores definidas en el sistema de diseño.
          </p>
        </div>
        <div className="ds-color-palettes">
          {Object.entries(colorPalettes).map(([key, palette]) => (
            <ColorPalette key={key} name={palette.name} colors={palette.colors} />
          ))}
        </div>
      </section>

      {/* Sección Tipografía */}
      <section className="ds-section" id="typography">
        <div className="ds-section__header">
          <h2 className="ds-section__title">Tipografía</h2>
          <p className="ds-section__description">
            Familia tipográfica base: <strong>Montserrat</strong> (texto general)<br />
            Familia tipográfica highlight: <strong>Roboto</strong> (números y precios)
          </p>
        </div>
        <div className="ds-typography-list">
          {typographyStyles.map((style) => (
            <TypographyItem
              key={style.name}
              name={style.name}
              className={style.className}
              example={style.example}
            />
          ))}
        </div>
      </section>

      {/* Sección Componentes */}
      <section className="ds-section" id="components">
        <div className="ds-section__header">
          <h2 className="ds-section__title">Componentes</h2>
          <p className="ds-section__description">
            Componentes reutilizables del sistema de diseño.
          </p>
        </div>

        {/* SidebarItem */}
        <div className="ds-component" id="ds-component-sidebaritem">
          <h3 className="ds-component__title">SidebarItem</h3>
          <p className="ds-component__description">
            Item de navegación del sidebar. Puede mostrarse en estado desplegado o colapsado.
          </p>
          <div className="ds-sidebar-item-grid">
            <SidebarItemShowcase title="Desplegado" collapsed={false} />
            <SidebarItemShowcase title="Colapsado" collapsed={true} />
          </div>
        </div>

        {/* SectionHeader */}
        <div className="ds-component" id="ds-component-sectionheader">
          <h3 className="ds-component__title">SectionHeader</h3>
          <p className="ds-component__description">
            Header reutilizable para las páginas de contenido. Incluye icono, título, subtítulo y área de acciones.
          </p>

          <div className="ds-component__grid">
            <Card className="ds-component__card--full">
              <h4 className="ds-component__subtitle">Completo</h4>
              <p className="ds-component__note">Con icono, título, subtítulo y acciones</p>
              <div className="ds-component__demo">
                <SectionHeader
                  icon={Armchair}
                  title="Productos"
                  subtitle="Gestionar stock, categorías y estados."
                >
                  <Button variant="outlined" color="primary">Exportar</Button>
                  <Button variant="filled" color="primary" icon={Plus}>Crear</Button>
                </SectionHeader>
              </div>
            </Card>

            <Card className="ds-component__card--full">
              <h4 className="ds-component__subtitle">Sin acciones</h4>
              <p className="ds-component__note">Solo icono, título y subtítulo</p>
              <div className="ds-component__demo">
                <SectionHeader
                  icon={ShoppingCart}
                  title="Pedidos"
                  subtitle="Crea órdenes y gestiona el flujo de alquileres."
                />
              </div>
            </Card>

            <Card className="ds-component__card--full">
              <h4 className="ds-component__subtitle">Mínimo</h4>
              <p className="ds-component__note">Solo título</p>
              <div className="ds-component__demo">
                <SectionHeader title="Configuración" />
              </div>
            </Card>

            <Card className="ds-component__card--full">
              <h4 className="ds-component__subtitle">Sin icono</h4>
              <p className="ds-component__note">Título, subtítulo y acciones</p>
              <div className="ds-component__demo">
                <SectionHeader
                  title="Eventos"
                  subtitle="Calendario de entregas y retiros programados."
                >
                  <Button variant="filled" color="secondary" icon={Calendar}>Ver calendario</Button>
                </SectionHeader>
              </div>
            </Card>
          </div>

          <div className="ds-component__props">
            <h4 className="ds-component__subtitle">Props</h4>
            <table className="ds-props-table">
              <thead>
                <tr>
                  <th>Prop</th>
                  <th>Tipo</th>
                  <th>Default</th>
                  <th>Descripción</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>icon</td><td>LucideIcon</td><td>-</td><td>Icono de la sección</td></tr>
                <tr><td>title</td><td>string</td><td>-</td><td>Título de la sección (requerido)</td></tr>
                <tr><td>subtitle</td><td>string</td><td>-</td><td>Subtítulo descriptivo</td></tr>
                <tr><td>children</td><td>ReactNode</td><td>-</td><td>Botones de acción</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* BackButton */}
        <div className="ds-component" id="ds-component-backbutton">
          <h3 className="ds-component__title">BackButton</h3>
          <p className="ds-component__description">
            Botón de navegación &quot;Volver&quot; con icono ChevronLeft. Se usa en todas las páginas de detalle
            para regresar al listado correspondiente.
          </p>

          <div className="ds-component__grid">
            <Card>
              <h4 className="ds-component__subtitle">Default</h4>
              <p className="ds-component__note">{'to="/productos"'}</p>
              <div className="ds-component__row">
                <BackButton to="/productos" />
              </div>
            </Card>
            <Card>
              <h4 className="ds-component__subtitle">Label personalizado</h4>
              <p className="ds-component__note">{'label="Volver al listado"'}</p>
              <div className="ds-component__row">
                <BackButton to="/clientes" label="Volver al listado" />
              </div>
            </Card>
          </div>

          <div className="ds-component__props">
            <h4 className="ds-component__subtitle">Props</h4>
            <table className="ds-props-table">
              <thead>
                <tr>
                  <th>Prop</th>
                  <th>Tipo</th>
                  <th>Default</th>
                  <th>Descripción</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>to</td><td>string</td><td>—</td><td>Ruta de destino para la navegación (requerido)</td></tr>
                <tr><td>label</td><td>string</td><td>&apos;Volver&apos;</td><td>Texto del botón</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Button */}
        <div className="ds-component" id="ds-component-button">
          <h3 className="ds-component__title">Button</h3>
          <p className="ds-component__description">
            Botón con múltiples variantes, colores y tamaños. Soporta íconos y puede funcionar como link.
          </p>

          <div className="ds-component__grid">
            <Card>
              <h4 className="ds-component__subtitle">Variantes</h4>
              <p className="ds-component__note">filled | outlined | text</p>
              <div className="ds-component__row">
                <Button variant="filled" color="primary">Filled</Button>
                <Button variant="outlined" color="primary">Outlined</Button>
                <Button variant="text" color="primary">Text</Button>
              </div>
            </Card>

            <Card>
              <h4 className="ds-component__subtitle">Colores</h4>
              <p className="ds-component__note">primary | secondary | neutral | success | error</p>
              <div className="ds-component__row">
                <Button variant="filled" color="primary">Primary</Button>
                <Button variant="filled" color="secondary">Secondary</Button>
                <Button variant="filled" color="neutral">Neutral</Button>
                <Button variant="filled" color="success">Success</Button>
                <Button variant="filled" color="error">Error</Button>
              </div>
            </Card>

            <Card>
              <h4 className="ds-component__subtitle">Tamaños</h4>
              <p className="ds-component__note">sm | md | lg</p>
              <div className="ds-component__row ds-component__row--align-center">
                <Button variant="filled" color="primary" size="sm">Small</Button>
                <Button variant="filled" color="primary" size="md">Medium</Button>
                <Button variant="filled" color="primary" size="lg">Large</Button>
              </div>
            </Card>

            <Card>
              <h4 className="ds-component__subtitle">Con ícono</h4>
              <p className="ds-component__note">icon | iconPosition: left | right</p>
              <div className="ds-component__row">
                <Button variant="filled" color="primary" icon={Plus}>Crear</Button>
                <Button variant="outlined" color="primary" icon={ArrowRight} iconPosition="right">Siguiente</Button>
                <Button variant="filled" color="secondary" icon={Mail} />
              </div>
            </Card>

            <Card>
              <h4 className="ds-component__subtitle">Disabled</h4>
              <div className="ds-component__row">
                <Button variant="filled" color="primary" disabled>Disabled</Button>
                <Button variant="outlined" color="primary" disabled>Disabled</Button>
                <Button variant="text" color="primary" disabled>Disabled</Button>
              </div>
            </Card>
          </div>

          <div className="ds-component__props">
            <h4 className="ds-component__subtitle">Props</h4>
            <table className="ds-props-table">
              <thead>
                <tr>
                  <th>Prop</th>
                  <th>Tipo</th>
                  <th>Default</th>
                  <th>Descripción</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>variant</td><td>'filled' | 'outlined' | 'text'</td><td>'filled'</td><td>Estilo visual del botón</td></tr>
                <tr><td>color</td><td>'primary' | 'secondary' | 'neutral' | 'success' | 'error'</td><td>'primary'</td><td>Color del botón</td></tr>
                <tr><td>size</td><td>'sm' | 'md' | 'lg'</td><td>'md'</td><td>Tamaño del botón</td></tr>
                <tr><td>icon</td><td>LucideIcon</td><td>-</td><td>Ícono a mostrar</td></tr>
                <tr><td>iconPosition</td><td>'left' | 'right'</td><td>'left'</td><td>Posición del ícono</td></tr>
                <tr><td>disabled</td><td>boolean</td><td>false</td><td>Estado deshabilitado</td></tr>
                <tr><td>to</td><td>string</td><td>-</td><td>Si se pasa, renderiza como Link</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Card */}
        <div className="ds-component" id="ds-component-card">
          <h3 className="ds-component__title">Card</h3>
          <p className="ds-component__description">
            Contenedor con fondo y sombra. Puede incluir subcomponentes Header, Body y Footer.
          </p>

          <div className="ds-component__grid">
            <Card>
              <h4 className="ds-component__subtitle">Básica</h4>
              <div className="ds-component__demo">
                <Card>
                  <p style={{ margin: 0 }}>Contenido de la card con padding por defecto.</p>
                </Card>
              </div>
            </Card>

            <Card>
              <h4 className="ds-component__subtitle">Sin padding</h4>
              <p className="ds-component__note">padding=false</p>
              <div className="ds-component__demo">
                <Card padding={false}>
                  <div style={{ padding: '16px' }}>Contenido sin padding de la card.</div>
                </Card>
              </div>
            </Card>

            <Card className="ds-component__card--full">
              <h4 className="ds-component__subtitle">Con subcomponentes</h4>
              <p className="ds-component__note">Card.Header | Card.Body | Card.Footer</p>
              <div className="ds-component__demo">
                <Card padding={false}>
                  <Card.Header>
                    <h4 style={{ margin: 0 }}>Título de la Card</h4>
                  </Card.Header>
                  <Card.Body>
                    <p style={{ margin: 0 }}>Este es el contenido principal de la card. Puede contener cualquier tipo de información.</p>
                  </Card.Body>
                  <Card.Footer>
                    <Button variant="text" color="primary">Cancelar</Button>
                    <Button variant="filled" color="primary">Confirmar</Button>
                  </Card.Footer>
                </Card>
              </div>
            </Card>
          </div>

          <div className="ds-component__props">
            <h4 className="ds-component__subtitle">Props</h4>
            <table className="ds-props-table">
              <thead>
                <tr>
                  <th>Prop</th>
                  <th>Tipo</th>
                  <th>Default</th>
                  <th>Descripción</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>padding</td><td>boolean</td><td>true</td><td>Aplica padding interno</td></tr>
                <tr><td>className</td><td>string</td><td>''</td><td>Clases adicionales</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Fab */}
        <div className="ds-component" id="ds-component-fab">
          <h3 className="ds-component__title">Fab</h3>
          <p className="ds-component__description">
            Floating Action Button. Botón de acción flotante para acciones principales.
          </p>

          <div className="ds-component__grid">
            <Card>
              <h4 className="ds-component__subtitle">Variantes</h4>
              <p className="ds-component__note">Solo ícono | Con texto (extended)</p>
              <div className="ds-component__row ds-component__row--align-center">
                <Fab icon={Plus} color="primary" />
                <Fab icon={Plus} color="primary">Crear producto</Fab>
              </div>
            </Card>

            <Card>
              <h4 className="ds-component__subtitle">Colores</h4>
              <p className="ds-component__note">primary | secondary</p>
              <div className="ds-component__row ds-component__row--align-center">
                <Fab icon={Plus} color="primary">Primary</Fab>
                <Fab icon={Plus} color="secondary">Secondary</Fab>
              </div>
            </Card>

            <Card>
              <h4 className="ds-component__subtitle">Tamaños</h4>
              <p className="ds-component__note">sm | md | lg</p>
              <div className="ds-component__row ds-component__row--align-center">
                <Fab icon={Plus} color="primary" size="sm" />
                <Fab icon={Plus} color="primary" size="md" />
                <Fab icon={Plus} color="primary" size="lg" />
              </div>
            </Card>

            <Card>
              <h4 className="ds-component__subtitle">Disabled</h4>
              <div className="ds-component__row ds-component__row--align-center">
                <Fab icon={Plus} color="primary" disabled />
                <Fab icon={Plus} color="primary" disabled>Disabled</Fab>
              </div>
            </Card>
          </div>

          <div className="ds-component__props">
            <h4 className="ds-component__subtitle">Props</h4>
            <table className="ds-props-table">
              <thead>
                <tr>
                  <th>Prop</th>
                  <th>Tipo</th>
                  <th>Default</th>
                  <th>Descripción</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>icon</td><td>LucideIcon</td><td>-</td><td>Ícono del FAB (requerido)</td></tr>
                <tr><td>color</td><td>'primary' | 'secondary'</td><td>'primary'</td><td>Color del FAB</td></tr>
                <tr><td>size</td><td>'sm' | 'md' | 'lg'</td><td>'md'</td><td>Tamaño del FAB</td></tr>
                <tr><td>disabled</td><td>boolean</td><td>false</td><td>Estado deshabilitado</td></tr>
                <tr><td>children</td><td>ReactNode</td><td>-</td><td>Texto (convierte en extended FAB)</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Input */}
        <div className="ds-component" id="ds-component-input">
          <h3 className="ds-component__title">Input</h3>
          <p className="ds-component__description">
            Campo de texto con soporte para label, ícono, estado de error y botón de limpiar.
          </p>

          <div className="ds-component__grid">
            <Card>
              <h4 className="ds-component__subtitle">Básico</h4>
              <Input
                label="Nombre"
                placeholder="Ingresa tu nombre"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
              />
            </Card>

            <Card>
              <h4 className="ds-component__subtitle">Con ícono izquierdo</h4>
              <p className="ds-component__note">leftIcon</p>
              <Input
                placeholder="Buscar..."
                leftIcon={Search}
              />
            </Card>

            <Card>
              <h4 className="ds-component__subtitle">Clearable</h4>
              <p className="ds-component__note">clearable | onClear</p>
              <Input
                label="Email"
                placeholder="correo@ejemplo.com"
                leftIcon={Mail}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                clearable
                onClear={() => setInputValue('')}
              />
            </Card>

            <Card>
              <h4 className="ds-component__subtitle">Con error</h4>
              <p className="ds-component__note">error</p>
              <Input
                label="Email"
                placeholder="correo@ejemplo.com"
                value="correo-invalido"
                error="El formato del email no es válido"
              />
            </Card>

            <Card>
              <h4 className="ds-component__subtitle">Disabled</h4>
              <Input
                label="Campo deshabilitado"
                placeholder="No editable"
                disabled
              />
            </Card>
          </div>

          <div className="ds-component__props">
            <h4 className="ds-component__subtitle">Props</h4>
            <table className="ds-props-table">
              <thead>
                <tr>
                  <th>Prop</th>
                  <th>Tipo</th>
                  <th>Default</th>
                  <th>Descripción</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>label</td><td>string</td><td>-</td><td>Etiqueta del campo</td></tr>
                <tr><td>placeholder</td><td>string</td><td>-</td><td>Texto placeholder</td></tr>
                <tr><td>type</td><td>string</td><td>'text'</td><td>Tipo de input HTML</td></tr>
                <tr><td>leftIcon</td><td>LucideIcon</td><td>-</td><td>Ícono a la izquierda</td></tr>
                <tr><td>clearable</td><td>boolean</td><td>false</td><td>Muestra botón para limpiar</td></tr>
                <tr><td>onClear</td><td>function</td><td>-</td><td>Callback al limpiar</td></tr>
                <tr><td>error</td><td>string</td><td>-</td><td>Mensaje de error</td></tr>
                <tr><td>disabled</td><td>boolean</td><td>false</td><td>Estado deshabilitado</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Select */}
        <div className="ds-component" id="ds-component-select">
          <h3 className="ds-component__title">Select</h3>
          <p className="ds-component__description">
            Campo de selección con soporte para label, placeholder y estado de error.
          </p>

          <div className="ds-component__grid">
            <Card>
              <h4 className="ds-component__subtitle">Básico</h4>
              <Select
                label="Categoría"
                placeholder="Selecciona una categoría"
                value={selectValue}
                onChange={(e) => setSelectValue(e.target.value)}
                options={SELECT_OPTIONS}
              />
            </Card>

            <Card>
              <h4 className="ds-component__subtitle">Con error</h4>
              <p className="ds-component__note">error</p>
              <Select
                label="Categoría"
                placeholder="Selecciona una categoría"
                options={SELECT_OPTIONS}
                error="Debes seleccionar una categoría"
              />
            </Card>

            <Card>
              <h4 className="ds-component__subtitle">Disabled</h4>
              <Select
                label="Categoría"
                placeholder="No disponible"
                options={SELECT_OPTIONS}
                disabled
              />
            </Card>
          </div>

          <div className="ds-component__props">
            <h4 className="ds-component__subtitle">Props</h4>
            <table className="ds-props-table">
              <thead>
                <tr>
                  <th>Prop</th>
                  <th>Tipo</th>
                  <th>Default</th>
                  <th>Descripción</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>label</td><td>string</td><td>-</td><td>Etiqueta del campo</td></tr>
                <tr><td>placeholder</td><td>string</td><td>'Selecciona una opción'</td><td>Texto placeholder</td></tr>
                <tr><td>options</td><td>{'{ value, label }[]'}</td><td>[]</td><td>Opciones del select</td></tr>
                <tr><td>error</td><td>string</td><td>-</td><td>Mensaje de error</td></tr>
                <tr><td>disabled</td><td>boolean</td><td>false</td><td>Estado deshabilitado</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* FilterToolbar */}
        <div className="ds-component" id="ds-component-filtertoolbar">
          <h3 className="ds-component__title">FilterToolbar</h3>
          <p className="ds-component__description">
            Barra de filtros minimalista y reutilizable.
          </p>

          <div className="ds-component__stack">
            <Card className="ds-component__card--full">
              <h4 className="ds-component__subtitle">Buscador con categorías</h4>
              <p className="ds-component__note">Input + Select</p>
              <div className="ds-component__demo ds-component__demo--no-padding">
                <FilterToolbar onClear={() => {}}>
                  <FilterToolbar.Field className="filter-toolbar__field--grow">
                    <Input placeholder="Buscar producto..." leftIcon={Search} />
                  </FilterToolbar.Field>
                  <FilterToolbar.Field className="filter-toolbar__field--select">
                    <Select placeholder="Todas las categorías" options={SELECT_OPTIONS} />
                  </FilterToolbar.Field>
                </FilterToolbar>
              </div>
            </Card>

            <Card className="ds-component__card--full">
              <h4 className="ds-component__subtitle">Fechas inicio y fin</h4>
              <p className="ds-component__note">Group de campos de fecha</p>
              <div className="ds-component__demo ds-component__demo--no-padding">
                <FilterToolbar onClear={() => {}}>
                  <FilterToolbar.Group>
                    <FilterToolbar.Field className="filter-toolbar__field--date">
                      <Datepicker label="Desde" defaultValue="2026-01-30" name="startDate" />
                    </FilterToolbar.Field>
                    <FilterToolbar.Field className="filter-toolbar__field--date">
                      <Datepicker label="Hasta" defaultValue="2026-03-31" name="endDate" />
                    </FilterToolbar.Field>
                  </FilterToolbar.Group>
                </FilterToolbar>
              </div>
            </Card>

            <Card className="ds-component__card--full">
              <h4 className="ds-component__subtitle">Buscador con fechas y estados</h4>
              <p className="ds-component__note">Input + fechas + Select</p>
              <div className="ds-component__demo ds-component__demo--no-padding">
                <FilterToolbar onClear={() => {}}>
                  <FilterToolbar.Field className="filter-toolbar__field--grow">
                    <Input placeholder="Buscar..." leftIcon={Search} />
                  </FilterToolbar.Field>
                  <FilterToolbar.Group>
                    <FilterToolbar.Field className="filter-toolbar__field--date">
                      <Datepicker label="Desde" defaultValue="2026-02-04" name="startDate2" />
                    </FilterToolbar.Field>
                    <FilterToolbar.Field className="filter-toolbar__field--date">
                      <Datepicker label="Hasta" defaultValue="2026-04-05" name="endDate2" />
                    </FilterToolbar.Field>
                  </FilterToolbar.Group>
                  <FilterToolbar.Field className="filter-toolbar__field--select">
                    <Select
                      placeholder="Todos los estados"
                      options={[
                        { value: 'pendiente', label: 'Pendiente' },
                        { value: 'confirmado', label: 'Confirmado' },
                        { value: 'entregado', label: 'Entregado' },
                      ]}
                    />
                  </FilterToolbar.Field>
                </FilterToolbar>
              </div>
            </Card>
          </div>

          <div className="ds-component__props">
            <h4 className="ds-component__subtitle">Props - FilterToolbar</h4>
            <table className="ds-props-table">
              <thead>
                <tr>
                  <th>Prop</th>
                  <th>Tipo</th>
                  <th>Default</th>
                  <th>Descripción</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>onClear</td><td>function</td><td>-</td><td>Callback al hacer clic en "Limpiar filtros"</td></tr>
                <tr><td>showClear</td><td>boolean</td><td>true</td><td>Muestra/oculta el botón de limpiar</td></tr>
                <tr><td>children</td><td>ReactNode</td><td>-</td><td>Contenido (Field, Group)</td></tr>
              </tbody>
            </table>

            <h4 className="ds-component__subtitle" style={{ marginTop: '24px' }}>Subcomponentes</h4>
            <table className="ds-props-table">
              <thead>
                <tr>
                  <th>Componente</th>
                  <th>Props</th>
                  <th>Descripción</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>FilterToolbar.Field</td><td>className, children</td><td>Contenedor de campo</td></tr>
                <tr><td>FilterToolbar.Group</td><td>children</td><td>Grupo de campos relacionados</td></tr>
              </tbody>
            </table>

            <h4 className="ds-component__subtitle" style={{ marginTop: '24px' }}>Clases de tamaño para Field</h4>
            <table className="ds-props-table">
              <thead>
                <tr>
                  <th>Clase</th>
                  <th>Uso</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>filter-toolbar__field--grow</td><td>Crece para ocupar espacio disponible</td></tr>
                <tr><td>filter-toolbar__field--date</td><td>Ancho fijo para fechas (180px)</td></tr>
                <tr><td>filter-toolbar__field--select</td><td>Ancho fijo para selects (220px)</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Table */}
        <div className="ds-component" id="ds-component-table">
          <h3 className="ds-component__title">Table</h3>
          <p className="ds-component__description">
            Tabla reutilizable con soporte para ordenamiento, filas clickeables, renders custom y escape hatch para DnD.
          </p>

          <TableShowcase />

          <div className="ds-component__props">
            <h4 className="ds-component__subtitle">Props - Table</h4>
            <table className="ds-props-table">
              <thead>
                <tr>
                  <th>Prop</th>
                  <th>Tipo</th>
                  <th>Default</th>
                  <th>Descripción</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>columns</td><td>{'Column[]'}</td><td>-</td><td>Definición de columnas (requerido)</td></tr>
                <tr><td>data</td><td>{'Object[]'}</td><td>-</td><td>Datos de las filas (requerido)</td></tr>
                <tr><td>keyField</td><td>string</td><td>'id'</td><td>Campo usado como key de React</td></tr>
                <tr><td>sortConfig</td><td>{'{ key, direction }'}</td><td>-</td><td>Estado de ordenamiento controlado</td></tr>
                <tr><td>onSort</td><td>function</td><td>-</td><td>Handler de ordenamiento</td></tr>
                <tr><td>onRowClick</td><td>{'(row) => void'}</td><td>-</td><td>Hace las filas clickeables</td></tr>
                <tr><td>renderBody</td><td>{'(data) => ReactNode'}</td><td>-</td><td>Escape hatch para cuerpo custom (DnD)</td></tr>
                <tr><td>className</td><td>string</td><td>''</td><td>Clase extra en el wrapper</td></tr>
                <tr><td>tableClassName</td><td>string</td><td>''</td><td>{'Clase extra en <table>'}</td></tr>
              </tbody>
            </table>

            <h4 className="ds-component__subtitle" style={{ marginTop: '24px' }}>Column config</h4>
            <table className="ds-props-table">
              <thead>
                <tr>
                  <th>Propiedad</th>
                  <th>Tipo</th>
                  <th>Descripción</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>key</td><td>string</td><td>ID único, también accede a row[key]</td></tr>
                <tr><td>header</td><td>string</td><td>Texto del encabezado</td></tr>
                <tr><td>sortKey</td><td>string</td><td>Si existe, la columna es ordenable</td></tr>
                <tr><td>width</td><td>string</td><td>CSS width (inline style)</td></tr>
                <tr><td>minWidth</td><td>string</td><td>CSS min-width (inline style)</td></tr>
                <tr><td>align</td><td>'left' | 'center' | 'right'</td><td>Alineación de th y td</td></tr>
                <tr><td>headerClassName</td><td>string</td><td>Clase extra en th</td></tr>
                <tr><td>cellClassName</td><td>string</td><td>Clase extra en td</td></tr>
                <tr><td>render</td><td>{'(value, row) => ReactNode'}</td><td>Render custom de la celda</td></tr>
              </tbody>
            </table>

            <h4 className="ds-component__subtitle" style={{ marginTop: '24px' }}>Hook: useTableSort(items)</h4>
            <table className="ds-props-table">
              <thead>
                <tr>
                  <th>Retorno</th>
                  <th>Tipo</th>
                  <th>Descripción</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>sortedItems</td><td>{'Object[]'}</td><td>Items ordenados según sortConfig</td></tr>
                <tr><td>sortConfig</td><td>{'{ key, direction }'}</td><td>Estado actual de ordenamiento</td></tr>
                <tr><td>toggleSort</td><td>{'(key) => void'}</td><td>{'Ciclo: null → asc → desc → null'}</td></tr>
                <tr><td>resetSort</td><td>{'() => void'}</td><td>Reinicia el ordenamiento</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal */}
        <div className="ds-component" id="ds-component-modal">
          <h3 className="ds-component__title">Modal</h3>
          <p className="ds-component__description">
            Componente de diálogo modal versátil. Soporta múltiples tamaños, cierre por overlay/escape,
            y subcomponentes para estructurar el contenido.
          </p>

          <div className="ds-component__grid">
            <Card>
              <h4 className="ds-component__subtitle">Básico</h4>
              <p className="ds-component__note">Header + Body + Footer</p>
              <div className="ds-component__row">
                <Button variant="outlined" color="primary" onClick={() => setModalBasic(true)}>
                  Abrir modal básico
                </Button>
              </div>
              <Modal isOpen={modalBasic} onClose={() => setModalBasic(false)} size="sm">
                <Modal.Header>
                  <Modal.Title>Título del Modal</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                  <p style={{ margin: 0 }}>
                    Este es el contenido del modal. Puede contener cualquier tipo de información,
                    formularios, o componentes.
                  </p>
                </Modal.Body>
                <Modal.Footer>
                  <Button variant="outlined" color="secondary" onClick={() => setModalBasic(false)}>
                    Cancelar
                  </Button>
                  <Button variant="filled" color="primary" onClick={() => setModalBasic(false)}>
                    Aceptar
                  </Button>
                </Modal.Footer>
              </Modal>
            </Card>

            <Card>
              <h4 className="ds-component__subtitle">Con formulario</h4>
              <p className="ds-component__note">Contenido interactivo</p>
              <div className="ds-component__row">
                <Button variant="outlined" color="primary" onClick={() => setModalForm(true)}>
                  Abrir modal con formulario
                </Button>
              </div>
              <Modal isOpen={modalForm} onClose={() => setModalForm(false)} size="md">
                <Modal.Header>
                  <Modal.Title>Crear nuevo producto</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <Input label="Nombre del producto" placeholder="Ej: Silla Tiffany" />
                    <Select
                      label="Categoría"
                      placeholder="Selecciona una categoría"
                      options={SELECT_OPTIONS}
                    />
                    <Input label="Stock inicial" placeholder="0" type="number" />
                  </div>
                </Modal.Body>
                <Modal.Footer>
                  <Button variant="outlined" color="secondary" onClick={() => setModalForm(false)}>
                    Cancelar
                  </Button>
                  <Button variant="filled" color="primary" onClick={() => setModalForm(false)}>
                    Crear producto
                  </Button>
                </Modal.Footer>
              </Modal>
            </Card>

            <Card>
              <h4 className="ds-component__subtitle">Confirmación</h4>
              <p className="ds-component__note">Acción destructiva</p>
              <div className="ds-component__row">
                <Button variant="outlined" color="error" onClick={() => setModalConfirm(true)}>
                  Eliminar item
                </Button>
              </div>
              <Modal isOpen={modalConfirm} onClose={() => setModalConfirm(false)} size="xs">
                <Modal.Header>
                  <Modal.Title>Confirmar eliminación</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                    <AlertTriangle size={24} style={{ color: '#EF4444', flexShrink: 0, marginTop: '2px' }} />
                    <p style={{ margin: 0 }}>
                      ¿Estás seguro de que deseas eliminar este elemento? Esta acción no se puede deshacer.
                    </p>
                  </div>
                </Modal.Body>
                <Modal.Footer>
                  <Button variant="outlined" color="secondary" onClick={() => setModalConfirm(false)}>
                    Cancelar
                  </Button>
                  <Button variant="filled" color="error" onClick={() => setModalConfirm(false)}>
                    Eliminar
                  </Button>
                </Modal.Footer>
              </Modal>
            </Card>

            <Card className="ds-component__card--full">
              <h4 className="ds-component__subtitle">Tamaños</h4>
              <p className="ds-component__note">xs | sm | md | lg | xl | full</p>
              <div className="ds-component__row">
                <Button variant="outlined" color="neutral" size="sm" onClick={() => setModalSizes({ ...modalSizes, xs: true })}>
                  XS (320px)
                </Button>
                <Button variant="outlined" color="neutral" size="sm" onClick={() => setModalSizes({ ...modalSizes, sm: true })}>
                  SM (400px)
                </Button>
                <Button variant="outlined" color="neutral" size="sm" onClick={() => setModalSizes({ ...modalSizes, md: true })}>
                  MD (500px)
                </Button>
                <Button variant="outlined" color="neutral" size="sm" onClick={() => setModalSizes({ ...modalSizes, lg: true })}>
                  LG (680px)
                </Button>
                <Button variant="outlined" color="neutral" size="sm" onClick={() => setModalSizes({ ...modalSizes, xl: true })}>
                  XL (900px)
                </Button>
                <Button variant="outlined" color="neutral" size="sm" onClick={() => setModalSizes({ ...modalSizes, full: true })}>
                  Full
                </Button>
              </div>
              {['xs', 'sm', 'md', 'lg', 'xl', 'full'].map((size) => (
                <Modal key={size} isOpen={modalSizes[size]} onClose={() => setModalSizes({ ...modalSizes, [size]: false })} size={size}>
                  <Modal.Header>
                    <Modal.Title>Modal tamaño {size.toUpperCase()}</Modal.Title>
                  </Modal.Header>
                  <Modal.Body>
                    <p style={{ margin: 0 }}>
                      Este modal tiene el tamaño <strong>{size}</strong>. El ancho máximo varía según el tamaño seleccionado.
                    </p>
                  </Modal.Body>
                  <Modal.Footer>
                    <Button variant="filled" color="primary" onClick={() => setModalSizes({ ...modalSizes, [size]: false })}>
                      Cerrar
                    </Button>
                  </Modal.Footer>
                </Modal>
              ))}
            </Card>
          </div>

          <div className="ds-component__props">
            <h4 className="ds-component__subtitle">Props - Modal</h4>
            <table className="ds-props-table">
              <thead>
                <tr>
                  <th>Prop</th>
                  <th>Tipo</th>
                  <th>Default</th>
                  <th>Descripción</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>isOpen</td><td>boolean</td><td>false</td><td>Controla si el modal está visible</td></tr>
                <tr><td>onClose</td><td>function</td><td>-</td><td>Callback al cerrar el modal</td></tr>
                <tr><td>size</td><td>'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'full'</td><td>'md'</td><td>Tamaño del modal</td></tr>
                <tr><td>closeOnOverlay</td><td>boolean</td><td>true</td><td>Cierra al hacer clic en el overlay</td></tr>
                <tr><td>closeOnEscape</td><td>boolean</td><td>true</td><td>Cierra al presionar Escape</td></tr>
                <tr><td>showCloseButton</td><td>boolean</td><td>true</td><td>Muestra el botón X de cerrar</td></tr>
              </tbody>
            </table>

            <h4 className="ds-component__subtitle" style={{ marginTop: '24px' }}>Subcomponentes</h4>
            <table className="ds-props-table">
              <thead>
                <tr>
                  <th>Componente</th>
                  <th>Descripción</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>Modal.Header</td><td>Contenedor del encabezado con borde inferior</td></tr>
                <tr><td>Modal.Title</td><td>Título del modal (h3)</td></tr>
                <tr><td>Modal.Body</td><td>Contenido principal con scroll si es necesario</td></tr>
                <tr><td>Modal.Footer</td><td>Pie con acciones, soporta align: left | center | right | between</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* EmptyState */}
        <div className="ds-component" id="ds-component-emptystate">
          <h3 className="ds-component__title">EmptyState</h3>
          <p className="ds-component__description">
            Estado vacío reutilizable para listas sin resultados. Incluye ícono, título, descripción y acción opcional.
          </p>

          <div className="ds-component__grid">
            <Card className="ds-component__card--full">
              <h4 className="ds-component__subtitle">Completo</h4>
              <p className="ds-component__note">icon + title + description + action</p>
              <div className="ds-component__demo">
                <EmptyState
                  icon={PackageSearch}
                  title="No se encontraron productos"
                  description="Probá ajustando los filtros de búsqueda"
                  onAction={() => {}}
                  actionLabel="Limpiar filtros"
                />
              </div>
            </Card>

            <Card>
              <h4 className="ds-component__subtitle">Sin acción</h4>
              <p className="ds-component__note">icon + title + description</p>
              <div className="ds-component__demo">
                <EmptyState
                  icon={CalendarSearch}
                  title="No hay eventos programados"
                  description="Los eventos aparecerán cuando se creen órdenes"
                />
              </div>
            </Card>

            <Card>
              <h4 className="ds-component__subtitle">Mínimo</h4>
              <p className="ds-component__note">icon + title</p>
              <div className="ds-component__demo">
                <EmptyState
                  icon={UserSearch}
                  title="No se encontraron clientes"
                />
              </div>
            </Card>

            <Card>
              <h4 className="ds-component__subtitle">Con acción personalizada</h4>
              <p className="ds-component__note">actionVariant="filled"</p>
              <div className="ds-component__demo">
                <EmptyState
                  icon={WalletCards}
                  title="Sin pagos registrados"
                  description="Comenzá registrando el primer pago"
                  onAction={() => {}}
                  actionLabel="Registrar pago"
                  actionVariant="filled"
                />
              </div>
            </Card>
          </div>

          <div className="ds-component__props">
            <h4 className="ds-component__subtitle">Props</h4>
            <table className="ds-props-table">
              <thead>
                <tr>
                  <th>Prop</th>
                  <th>Tipo</th>
                  <th>Default</th>
                  <th>Descripción</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>icon</td><td>LucideIcon</td><td>-</td><td>Ícono central del estado vacío</td></tr>
                <tr><td>title</td><td>string</td><td>-</td><td>Título del estado vacío (requerido)</td></tr>
                <tr><td>description</td><td>string</td><td>-</td><td>Texto descriptivo secundario</td></tr>
                <tr><td>onAction</td><td>function</td><td>-</td><td>Callback del botón de acción</td></tr>
                <tr><td>actionLabel</td><td>string</td><td>'Limpiar filtros'</td><td>Texto del botón de acción</td></tr>
                <tr><td>actionVariant</td><td>'filled' | 'outlined'</td><td>'outlined'</td><td>Variante visual del botón</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* StatusBadge */}
        <div className="ds-component" id="ds-component-statusbadge">
          <h3 className="ds-component__title">StatusBadge</h3>
          <p className="ds-component__description">
            Badge semántico para mostrar estados y categorías. Mapea variantes de negocio a colores del design system.
          </p>

          <div className="ds-component__grid">
            <Card className="ds-component__card--full">
              <h4 className="ds-component__subtitle">Variantes de negocio</h4>
              <p className="ds-component__note">Nombres semánticos mapeados a colores</p>
              <div className="ds-component__row">
                <StatusBadge variant="confirmado">Confirmado</StatusBadge>
                <StatusBadge variant="pre-reserva">Pre-reserva</StatusBadge>
                <StatusBadge variant="en-proceso">En proceso</StatusBadge>
                <StatusBadge variant="entregado">Entregado</StatusBadge>
                <StatusBadge variant="cancelado">Cancelado</StatusBadge>
                <StatusBadge variant="pendiente">Pendiente</StatusBadge>
                <StatusBadge variant="pagado">Pagado</StatusBadge>
                <StatusBadge variant="parcial">Parcial</StatusBadge>
              </div>
            </Card>

            <Card>
              <h4 className="ds-component__subtitle">Categorías de cliente</h4>
              <p className="ds-component__note">premium | regular | nuevo</p>
              <div className="ds-component__row">
                <StatusBadge variant="premium">Premium</StatusBadge>
                <StatusBadge variant="regular">Regular</StatusBadge>
                <StatusBadge variant="nuevo">Nuevo</StatusBadge>
              </div>
            </Card>

            <Card>
              <h4 className="ds-component__subtitle">Colores directos</h4>
              <p className="ds-component__note">primary | warning | info | success | error | neutral</p>
              <div className="ds-component__row">
                <StatusBadge variant="primary">Primary</StatusBadge>
                <StatusBadge variant="warning">Warning</StatusBadge>
                <StatusBadge variant="info">Info</StatusBadge>
                <StatusBadge variant="success">Success</StatusBadge>
                <StatusBadge variant="error">Error</StatusBadge>
                <StatusBadge variant="neutral">Neutral</StatusBadge>
              </div>
            </Card>
          </div>

          <div className="ds-component__props">
            <h4 className="ds-component__subtitle">Props</h4>
            <table className="ds-props-table">
              <thead>
                <tr>
                  <th>Prop</th>
                  <th>Tipo</th>
                  <th>Default</th>
                  <th>Descripción</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>variant</td><td>string</td><td>'neutral'</td><td>Variante semántica o color directo</td></tr>
                <tr><td>children</td><td>ReactNode</td><td>-</td><td>Contenido del badge</td></tr>
                <tr><td>className</td><td>string</td><td>''</td><td>Clases CSS adicionales</td></tr>
              </tbody>
            </table>

            <h4 className="ds-component__subtitle" style={{ marginTop: '24px' }}>Mapeo de variantes</h4>
            <table className="ds-props-table">
              <thead>
                <tr>
                  <th>Variante</th>
                  <th>Color</th>
                  <th>Uso</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>confirmado / primary / premium</td><td>Primary</td><td>Estados confirmados, categoría premium</td></tr>
                <tr><td>pre-reserva / pendiente / warning</td><td>Warning</td><td>Estados pendientes, pre-reservas</td></tr>
                <tr><td>en-proceso / parcial / regular / info</td><td>Info</td><td>Estados en progreso, pagos parciales</td></tr>
                <tr><td>entregado / pagado / nuevo / success</td><td>Success</td><td>Estados completados, clientes nuevos</td></tr>
                <tr><td>cancelado / error</td><td>Error</td><td>Estados cancelados o con error</td></tr>
                <tr><td>neutral</td><td>Neutral</td><td>Fallback por defecto</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* DataRow */}
        <div className="ds-component" id="ds-component-datarow">
          <h3 className="ds-component__title">DataRow</h3>
          <p className="ds-component__description">
            Componente para mostrar pares label/value en filas. Ideal para resúmenes de pagos, totales de órdenes
            y cualquier listado de datos clave-valor. Incluye variantes para totales, destacados y valores pagados.
          </p>

          <div className="ds-component__stack">
            <Card>
              <h4 className="ds-component__subtitle">Variantes</h4>
              <p className="ds-component__note">default, total, highlight, paid</p>
              <div className="ds-component__demo" style={{ maxWidth: '400px' }}>
                <DataRow.Group>
                  <DataRow label="Subtotal productos" value="$ 45.000" />
                  <DataRow label="Traslado" value="$ 5.000" />
                  <DataRow label="IVA (21%)" value="$ 10.500" />
                  <DataRow label="Total" value="$ 60.500" variant="total" />
                  <DataRow.Divider />
                  <DataRow label="Pagado" value="$ 30.000" variant="paid" />
                  <DataRow label="Saldo" value="$ 30.500" variant="highlight" />
                </DataRow.Group>
              </div>
            </Card>

            <Card>
              <h4 className="ds-component__subtitle">Uso en modal (resumen compacto)</h4>
              <div className="ds-component__demo" style={{ maxWidth: '400px', background: 'var(--color-bg-secondary)', borderRadius: '8px', padding: '16px' }}>
                <DataRow.Group>
                  <DataRow label="Pedido" value="#1042 — Sociedad Rural" />
                  <DataRow label="Total" value="$ 120.000" />
                  <DataRow label="Pagado" value="$ 80.000" />
                  <DataRow label="Saldo restante" value="$ 40.000" variant="highlight" />
                </DataRow.Group>
              </div>
            </Card>
          </div>

          <div className="ds-component__props">
            <h4 className="ds-component__subtitle">Props — DataRow</h4>
            <table className="ds-props-table">
              <thead>
                <tr>
                  <th>Prop</th>
                  <th>Tipo</th>
                  <th>Default</th>
                  <th>Descripción</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>label</td><td>ReactNode</td><td>—</td><td>Texto del lado izquierdo (etiqueta)</td></tr>
                <tr><td>value</td><td>ReactNode</td><td>—</td><td>Texto del lado derecho (valor)</td></tr>
                <tr><td>variant</td><td>&apos;total&apos; | &apos;highlight&apos; | &apos;paid&apos;</td><td>—</td><td>Variante visual: total (borde + bold), highlight (borde + semibold), paid (verde)</td></tr>
                <tr><td>className</td><td>string</td><td>—</td><td>Clases CSS adicionales</td></tr>
              </tbody>
            </table>

            <h4 className="ds-component__subtitle" style={{ marginTop: '24px' }}>Subcomponentes</h4>
            <table className="ds-props-table">
              <thead>
                <tr>
                  <th>Componente</th>
                  <th>Props</th>
                  <th>Descripción</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>DataRow.Group</td><td>children, className</td><td>Contenedor flex-column con gap para agrupar DataRows</td></tr>
                <tr><td>DataRow.Divider</td><td>—</td><td>Línea divisoria horizontal entre bloques de DataRows</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* ConfirmModal */}
        <div className="ds-component" id="ds-component-confirmmodal">
          <h3 className="ds-component__title">ConfirmModal</h3>
          <p className="ds-component__description">
            Modal de confirmación para acciones destructivas. Incluye ícono de alerta, mensaje y botones de acción.
          </p>

          <div className="ds-component__grid">
            <Card>
              <h4 className="ds-component__subtitle">Default</h4>
              <p className="ds-component__note">Confirmación de eliminación estándar</p>
              <div className="ds-component__row">
                <Button variant="outlined" color="error" onClick={() => setConfirmModalOpen(true)}>
                  Eliminar producto
                </Button>
              </div>
              <ConfirmModal
                isOpen={confirmModalOpen}
                onClose={() => setConfirmModalOpen(false)}
                onConfirm={() => setConfirmModalOpen(false)}
                message="¿Estás seguro de que deseas eliminar este producto? Esta acción no se puede deshacer."
              />
            </Card>

            <Card>
              <h4 className="ds-component__subtitle">Personalizado</h4>
              <p className="ds-component__note">Título, labels y color custom</p>
              <div className="ds-component__row">
                <Button variant="outlined" color="warning" onClick={() => setConfirmModalCustom(true)}>
                  Desactivar cliente
                </Button>
              </div>
              <ConfirmModal
                isOpen={confirmModalCustom}
                onClose={() => setConfirmModalCustom(false)}
                onConfirm={() => setConfirmModalCustom(false)}
                title="Confirmar desactivación"
                message={
                  <>
                    <p>¿Deseas desactivar este cliente? No podrá realizar nuevas reservas.</p>
                    <p style={{ color: '#FFA800', marginTop: '8px', fontWeight: 500 }}>Se mantendrán las reservas existentes.</p>
                  </>
                }
                confirmLabel="Desactivar"
                confirmColor="warning"
                cancelLabel="Volver"
              />
            </Card>
          </div>

          <div className="ds-component__props">
            <h4 className="ds-component__subtitle">Props</h4>
            <table className="ds-props-table">
              <thead>
                <tr>
                  <th>Prop</th>
                  <th>Tipo</th>
                  <th>Default</th>
                  <th>Descripción</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>isOpen</td><td>boolean</td><td>false</td><td>Controla si el modal está visible</td></tr>
                <tr><td>onClose</td><td>function</td><td>-</td><td>Callback al cerrar</td></tr>
                <tr><td>onConfirm</td><td>function</td><td>-</td><td>Callback al confirmar la acción</td></tr>
                <tr><td>title</td><td>string</td><td>'Confirmar eliminación'</td><td>Título del modal</td></tr>
                <tr><td>message</td><td>string | ReactNode</td><td>-</td><td>Mensaje o contenido JSX</td></tr>
                <tr><td>confirmLabel</td><td>string</td><td>'Eliminar'</td><td>Texto del botón de confirmación</td></tr>
                <tr><td>confirmColor</td><td>string</td><td>'error'</td><td>Color del botón de confirmación</td></tr>
                <tr><td>cancelLabel</td><td>string</td><td>'Cancelar'</td><td>Texto del botón de cancelar</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* CategoriesModal */}
        <div className="ds-component" id="ds-component-categoriesmodal">
          <h3 className="ds-component__title">CategoriesModal</h3>
          <p className="ds-component__description">
            Modal CRUD para gestionar categorías. Permite crear, editar y eliminar categorías en una lista interactiva.
          </p>

          <div className="ds-component__grid">
            <Card>
              <h4 className="ds-component__subtitle">Con categorías iniciales</h4>
              <p className="ds-component__note">initialCategories + title</p>
              <div className="ds-component__row">
                <Button variant="outlined" color="primary" onClick={() => setCategoriesModalOpen(true)}>
                  Gestionar categorías
                </Button>
              </div>
              <CategoriesModal
                isOpen={categoriesModalOpen}
                onClose={() => setCategoriesModalOpen(false)}
                title="Categorías de producto"
                initialCategories={['Sillas', 'Mesas', 'Manteles', 'Vajilla']}
              />
            </Card>
          </div>

          <div className="ds-component__props">
            <h4 className="ds-component__subtitle">Props</h4>
            <table className="ds-props-table">
              <thead>
                <tr>
                  <th>Prop</th>
                  <th>Tipo</th>
                  <th>Default</th>
                  <th>Descripción</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>isOpen</td><td>boolean</td><td>false</td><td>Controla si el modal está visible</td></tr>
                <tr><td>onClose</td><td>function</td><td>-</td><td>Callback al cerrar</td></tr>
                <tr><td>title</td><td>string</td><td>'Gestionar categorías'</td><td>Título del modal</td></tr>
                <tr><td>initialCategories</td><td>string[]</td><td>[]</td><td>Categorías iniciales para la lista</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Tooltip */}
        <div className="ds-component" id="ds-component-tooltip">
          <h3 className="ds-component__title">Tooltip</h3>
          <p className="ds-component__description">
            Tooltip CSS-only que se muestra al hacer hover. Si <code>text</code> es vacío o falsy, renderiza solo el children sin wrapper.
            Ideal para botones disabled envueltos en un <code>{'<span>'}</code> que permite recibir hover.
          </p>

          <div className="ds-component__grid">
            <Card>
              <h4 className="ds-component__subtitle">Posiciones</h4>
              <p className="ds-component__note">top | bottom | left | right</p>
              <div className="ds-component__row" style={{ gap: '32px', justifyContent: 'center', padding: '24px 0' }}>
                <Tooltip text="Tooltip arriba" position="top">
                  <Button variant="outlined" color="neutral">Top</Button>
                </Tooltip>
                <Tooltip text="Tooltip abajo" position="bottom">
                  <Button variant="outlined" color="neutral">Bottom</Button>
                </Tooltip>
                <Tooltip text="Tooltip izquierda" position="left">
                  <Button variant="outlined" color="neutral">Left</Button>
                </Tooltip>
                <Tooltip text="Tooltip derecha" position="right">
                  <Button variant="outlined" color="neutral">Right</Button>
                </Tooltip>
              </div>
            </Card>

            <Card>
              <h4 className="ds-component__subtitle">En botón disabled</h4>
              <p className="ds-component__note">El wrapper span permite hover en botones disabled</p>
              <div className="ds-component__row" style={{ justifyContent: 'center', padding: '24px 0' }}>
                <Tooltip text="Agrega al menos un producto" position="bottom">
                  <Button variant="filled" color="primary" icon={CheckCircle} disabled>
                    Confirmar pre-reserva
                  </Button>
                </Tooltip>
              </div>
            </Card>

            <Card>
              <h4 className="ds-component__subtitle">Condicional</h4>
              <p className="ds-component__note">text vacío = sin tooltip</p>
              <div className="ds-component__row" style={{ justifyContent: 'center', padding: '24px 0' }}>
                <Tooltip text="" position="top">
                  <Button variant="filled" color="primary">Sin tooltip</Button>
                </Tooltip>
              </div>
            </Card>
          </div>

          <div className="ds-component__props">
            <h4 className="ds-component__subtitle">Props</h4>
            <table className="ds-props-table">
              <thead>
                <tr>
                  <th>Prop</th>
                  <th>Tipo</th>
                  <th>Default</th>
                  <th>Descripción</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>text</td><td>string</td><td>-</td><td>Texto del tooltip. Si es falsy, no renderiza wrapper</td></tr>
                <tr><td>position</td><td>'top' | 'bottom' | 'left' | 'right'</td><td>'top'</td><td>Posición del tooltip</td></tr>
                <tr><td>className</td><td>string</td><td>''</td><td>Clases CSS adicionales</td></tr>
                <tr><td>children</td><td>ReactNode</td><td>-</td><td>Elemento que activa el tooltip al hover</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Toast */}
        <div className="ds-component" id="ds-component-toast">
          <h3 className="ds-component__title">Toast</h3>
          <p className="ds-component__description">
            Sistema de notificaciones tipo snackbar. Se muestra en la parte inferior central de la pantalla con auto-dismiss configurable.
            Usa <code>useToast()</code> para disparar toasts desde cualquier componente.
          </p>

          <div className="ds-component__grid">
            <Card>
              <h4 className="ds-component__subtitle">Variantes</h4>
              <p className="ds-component__note">success | error | warning | info</p>
              <div className="ds-component__row">
                <Button variant="filled" color="success" onClick={() => toast.success('Operación exitosa')}>
                  Success
                </Button>
                <Button variant="filled" color="error" onClick={() => toast.error('Ocurrió un error')}>
                  Error
                </Button>
                <Button variant="outlined" color="neutral" onClick={() => toast.warning('Atención: stock bajo')}>
                  Warning
                </Button>
                <Button variant="outlined" color="neutral" onClick={() => toast.info('Información actualizada')}>
                  Info
                </Button>
              </div>
            </Card>

            <Card>
              <h4 className="ds-component__subtitle">Duración personalizada</h4>
              <p className="ds-component__note">Segundo parámetro en ms (default: 4000)</p>
              <div className="ds-component__row">
                <Button variant="outlined" color="primary" onClick={() => toast.success('Desaparece en 2s', 2000)}>
                  2 segundos
                </Button>
                <Button variant="outlined" color="primary" onClick={() => toast.info('Desaparece en 8s', 8000)}>
                  8 segundos
                </Button>
              </div>
            </Card>
          </div>

          <div className="ds-component__props">
            <h4 className="ds-component__subtitle">Hook: useToast()</h4>
            <table className="ds-props-table">
              <thead>
                <tr>
                  <th>Método</th>
                  <th>Parámetros</th>
                  <th>Descripción</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>success(message, duration?)</td><td>string, number</td><td>Toast verde de éxito</td></tr>
                <tr><td>error(message, duration?)</td><td>string, number</td><td>Toast rojo de error</td></tr>
                <tr><td>warning(message, duration?)</td><td>string, number</td><td>Toast naranja de advertencia</td></tr>
                <tr><td>info(message, duration?)</td><td>string, number</td><td>Toast azul informativo</td></tr>
                <tr><td>addToast({'{ message, variant, duration }'})</td><td>object</td><td>API genérica para crear un toast</td></tr>
                <tr><td>removeToast(id)</td><td>number</td><td>Eliminar un toast manualmente</td></tr>
              </tbody>
            </table>

            <h4 className="ds-component__subtitle" style={{ marginTop: '24px' }}>ToastContainer</h4>
            <table className="ds-props-table">
              <thead>
                <tr>
                  <th>Componente</th>
                  <th>Descripción</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>ToastContainer</td><td>Renderiza los toasts activos via portal. Se coloca una vez en App.jsx dentro de ToastProvider.</td></tr>
                <tr><td>ToastProvider</td><td>Context provider que envuelve la app. Provee el estado y métodos del hook.</td></tr>
              </tbody>
            </table>

            <h4 className="ds-component__subtitle" style={{ marginTop: '24px' }}>Import</h4>
            <div className="ds-formatter-import">
              <code>{"import { useToast } from '@/hooks/useToast'"}</code>
            </div>
          </div>
        </div>
      </section>

      {/* Sección Utilidades */}
      <section className="ds-section" id="utilities">
        <div className="ds-section__header">
          <h2 className="ds-section__title">Utilidades</h2>
          <p className="ds-section__description">
            Funciones utilitarias compartidas para formateo de datos.
          </p>
        </div>

        {/* useClickOutside */}
        <div className="ds-component" id="ds-component-useclickoutside">
          <h3 className="ds-component__title">useClickOutside</h3>
          <p className="ds-component__description">
            Hook que detecta clicks fuera de un elemento referenciado y ejecuta un callback.
            Útil para cerrar dropdowns, popups y modales al hacer click fuera de ellos.
          </p>

          <div className="ds-component__grid">
            <Card className="ds-component__card--full">
              <h4 className="ds-component__subtitle">Demo interactiva</h4>
              <p className="ds-component__note">Hacé click en el botón para abrir el popup, y luego click fuera para cerrarlo</p>
              <UseClickOutsideDemo />
            </Card>
          </div>

          <div className="ds-component__props">
            <h4 className="ds-component__subtitle">API</h4>
            <table className="ds-props-table">
              <thead>
                <tr>
                  <th>Parámetro</th>
                  <th>Tipo</th>
                  <th>Default</th>
                  <th>Descripción</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>ref</td><td>RefObject</td><td>—</td><td>Ref del elemento que define el área &quot;interior&quot;</td></tr>
                <tr><td>handler</td><td>() =&gt; void</td><td>—</td><td>Callback que se ejecuta al hacer click fuera del elemento</td></tr>
                <tr><td>enabled</td><td>boolean</td><td>true</td><td>Activa/desactiva el listener. Útil para condicionar con el estado de apertura</td></tr>
              </tbody>
            </table>

            <h4 className="ds-component__subtitle" style={{ marginTop: '24px' }}>Import</h4>
            <div className="ds-formatter-import">
              <code>{"import { useClickOutside } from '@/hooks/useClickOutside'"}</code>
            </div>

            <h4 className="ds-component__subtitle" style={{ marginTop: '24px' }}>Uso</h4>
            <div className="ds-formatter-import">
              <code style={{ whiteSpace: 'pre' }}>{"const ref = useRef(null)\nuseClickOutside(ref, () => setOpen(false), open)"}</code>
            </div>
          </div>
        </div>

        {/* useListFilters */}
        <div className="ds-component" id="ds-component-uselistfilters">
          <h3 className="ds-component__title">useListFilters</h3>
          <p className="ds-component__description">
            Hook que encapsula el estado de filtros de una página de listado. Gestiona múltiples filtros con un solo hook,
            provee detección automática de filtros activos y función de limpieza.
          </p>

          <div className="ds-component__grid">
            <Card className="ds-component__card--full">
              <h4 className="ds-component__subtitle">Demo interactiva</h4>
              <p className="ds-component__note">Escribí en el buscador o seleccioná una categoría para filtrar la lista</p>
              <UseListFiltersDemo />
            </Card>
          </div>

          <div className="ds-component__props">
            <h4 className="ds-component__subtitle">API</h4>
            <table className="ds-props-table">
              <thead>
                <tr>
                  <th>Parámetro / Retorno</th>
                  <th>Tipo</th>
                  <th>Descripción</th>
                </tr>
              </thead>
              <tbody>
                <tr><td><strong>initialFilters</strong> (param)</td><td>{'Record<string, string>'}</td><td>Objeto con las claves y valores iniciales de cada filtro</td></tr>
                <tr><td>filters</td><td>{'Record<string, string>'}</td><td>Estado actual de los filtros</td></tr>
                <tr><td>setFilter</td><td>(key, value) =&gt; void</td><td>Actualiza un filtro individual por clave</td></tr>
                <tr><td>clearFilters</td><td>() =&gt; void</td><td>Resetea todos los filtros a cadena vacía</td></tr>
                <tr><td>hasFilters</td><td>boolean</td><td>true si algún filtro tiene un valor truthy</td></tr>
              </tbody>
            </table>

            <h4 className="ds-component__subtitle" style={{ marginTop: '24px' }}>Import</h4>
            <div className="ds-formatter-import">
              <code>{"import { useListFilters } from '@/hooks/useListFilters'"}</code>
            </div>

            <h4 className="ds-component__subtitle" style={{ marginTop: '24px' }}>Uso</h4>
            <div className="ds-formatter-import">
              <code style={{ whiteSpace: 'pre' }}>{"const { filters, setFilter, clearFilters, hasFilters } = useListFilters({\n  searchTerm: '', selectedCategory: '',\n})\nconst { searchTerm, selectedCategory } = filters"}</code>
            </div>
          </div>
        </div>

        {/* useFormWithReset */}
        <div className="ds-component" id="ds-component-useformwithreset">
          <h3 className="ds-component__title">useFormWithReset</h3>
          <p className="ds-component__description">
            Hook que sincroniza el estado de un formulario con una entidad externa. Cuando la entidad cambia
            (ej: se selecciona otro usuario para editar), el formulario se resetea automáticamente usando una
            función de mapeo.
          </p>

          <div className="ds-component__grid">
            <Card className="ds-component__card--full">
              <h4 className="ds-component__subtitle">Demo interactiva</h4>
              <UseFormWithResetDemo />
            </Card>
          </div>

          <div className="ds-component__props">
            <h4 className="ds-component__subtitle">API</h4>
            <table className="ds-props-table">
              <thead>
                <tr>
                  <th>Parámetro / Retorno</th>
                  <th>Tipo</th>
                  <th>Descripción</th>
                </tr>
              </thead>
              <tbody>
                <tr><td><strong>entity</strong> (param)</td><td>any</td><td>Entidad que dispara el reset cuando cambia por referencia</td></tr>
                <tr><td><strong>mapEntityToForm</strong> (param)</td><td>(entity) =&gt; object</td><td>Función que transforma la entidad en el estado inicial del form</td></tr>
                <tr><td>form</td><td>object</td><td>Estado actual del formulario</td></tr>
                <tr><td>setForm</td><td>(form) =&gt; void</td><td>Reemplaza el estado completo del formulario</td></tr>
                <tr><td>setField</td><td>(key, value) =&gt; void</td><td>Actualiza un campo individual del formulario</td></tr>
              </tbody>
            </table>

            <h4 className="ds-component__subtitle" style={{ marginTop: '24px' }}>Import</h4>
            <div className="ds-formatter-import">
              <code>{"import { useFormWithReset } from '@/hooks/useFormWithReset'"}</code>
            </div>

            <h4 className="ds-component__subtitle" style={{ marginTop: '24px' }}>Uso</h4>
            <div className="ds-formatter-import">
              <code style={{ whiteSpace: 'pre' }}>{"const { form, setField } = useFormWithReset(user, (u) => ({\n  firstName: u?.firstName || '',\n  lastName: u?.lastName || '',\n  email: u?.email || '',\n}))"}</code>
            </div>
          </div>
        </div>

        {/* Formatters */}
        <div className="ds-component" id="ds-component-formatters">
          <h3 className="ds-component__title">Formatters</h3>
          <p className="ds-component__description">
            Funciones de formateo reutilizables exportadas desde <code>src/utils/formatters.js</code>. Proveen formato consistente de precios y fechas en toda la aplicación.
          </p>

          <div className="ds-component__grid">
            <Card>
              <h4 className="ds-component__subtitle">formatPrice</h4>
              <p className="ds-component__note">{'formatPrice(value: number) → string'}</p>
              <div className="ds-formatter-examples">
                <div className="ds-formatter-example">
                  <span className="ds-formatter-example__input">formatPrice(1200)</span>
                  <span className="ds-formatter-example__arrow">&rarr;</span>
                  <span className="ds-formatter-example__output">{formatPrice(1200)}</span>
                </div>
                <div className="ds-formatter-example">
                  <span className="ds-formatter-example__input">formatPrice(3500)</span>
                  <span className="ds-formatter-example__arrow">&rarr;</span>
                  <span className="ds-formatter-example__output">{formatPrice(3500)}</span>
                </div>
                <div className="ds-formatter-example">
                  <span className="ds-formatter-example__input">formatPrice(150000)</span>
                  <span className="ds-formatter-example__arrow">&rarr;</span>
                  <span className="ds-formatter-example__output">{formatPrice(150000)}</span>
                </div>
                <div className="ds-formatter-example">
                  <span className="ds-formatter-example__input">formatPrice(0)</span>
                  <span className="ds-formatter-example__arrow">&rarr;</span>
                  <span className="ds-formatter-example__output">{formatPrice(0)}</span>
                </div>
              </div>
            </Card>

            <Card>
              <h4 className="ds-component__subtitle">formatDate</h4>
              <p className="ds-component__note">{'formatDate(isoString: string) → string'}</p>
              <div className="ds-formatter-examples">
                <div className="ds-formatter-example">
                  <span className="ds-formatter-example__input">formatDate('2026-02-08T10:30:00Z')</span>
                  <span className="ds-formatter-example__arrow">&rarr;</span>
                  <span className="ds-formatter-example__output">{formatDate('2026-02-08T10:30:00Z')}</span>
                </div>
                <div className="ds-formatter-example">
                  <span className="ds-formatter-example__input">formatDate('2025-12-25T00:00:00Z')</span>
                  <span className="ds-formatter-example__arrow">&rarr;</span>
                  <span className="ds-formatter-example__output">{formatDate('2025-12-25T00:00:00Z')}</span>
                </div>
                <div className="ds-formatter-example">
                  <span className="ds-formatter-example__input">formatDate(null)</span>
                  <span className="ds-formatter-example__arrow">&rarr;</span>
                  <span className="ds-formatter-example__output">{formatDate(null)}</span>
                </div>
                <div className="ds-formatter-example">
                  <span className="ds-formatter-example__input">formatDate('')</span>
                  <span className="ds-formatter-example__arrow">&rarr;</span>
                  <span className="ds-formatter-example__output">{formatDate('')}</span>
                </div>
              </div>
            </Card>
          </div>

          <div className="ds-component__props">
            <h4 className="ds-component__subtitle">API</h4>
            <table className="ds-props-table">
              <thead>
                <tr>
                  <th>Función</th>
                  <th>Parámetro</th>
                  <th>Retorno</th>
                  <th>Descripción</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>formatPrice</td><td>value: number</td><td>string</td><td>Formatea número como precio en formato argentino ($ 1.200)</td></tr>
                <tr><td>formatDate</td><td>isoString: string</td><td>string</td><td>Formatea fecha ISO a DD/MM/YYYY. Retorna '—' si es falsy</td></tr>
              </tbody>
            </table>

            <h4 className="ds-component__subtitle" style={{ marginTop: '24px' }}>Import</h4>
            <div className="ds-formatter-import">
              <code>{"import { formatPrice, formatDate } from '@/utils/formatters'"}</code>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default DesignSystem
