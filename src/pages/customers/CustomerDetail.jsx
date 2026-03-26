import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useFormWithReset } from '@/hooks/useFormWithReset'
import {
  Trash2,
  Settings2,
  Pencil,
  Plus,
  Check,
} from 'lucide-react'
import BackButton from '@/components/ui/BackButton/BackButton'
import { useToast } from '@/hooks/useToast'
import ConfirmModal from '@/components/ui/ConfirmModal/ConfirmModal'
import CategoriesModal from '@/components/ui/CategoriesModal/CategoriesModal'
import Card from '@/components/ui/Card/Card'
import Button from '@/components/ui/Button/Button'
import Select from '@/components/ui/Select/Select'
import Input from '@/components/ui/Input/Input'
import Modal from '@/components/ui/Modal/Modal'
import Table from '@/components/ui/Table/Table'

// ---- Mock Data (aligned with GET_CUSTOMER_DETAIL / GET_CUSTOMER_CATEGORIES / GET_AGENT_CATEGORIES) ----

const CATEGORIES = [
  { value: 1, label: 'Premium' },
  { value: 2, label: 'Regular' },
  { value: 3, label: 'Nuevo' },
]

const MOCK_CATEGORIES = [
  'Premium', 'Regular', 'Nuevo', 'VIP', 'Corporativo', 'Mayorista',
]

const COMPANIES = [
  { value: 1, label: 'Eventos del Sol' },
  { value: 2, label: 'Fiestas JP' },
  { value: 3, label: 'Catering Elegance' },
  { value: 5, label: 'Bodas & Eventos' },
  { value: 6, label: 'DS Producciones' },
  { value: 8, label: 'Eventos MR' },
  { value: 9, label: 'Wedding Planner PG' },
]

const AGENT_CATEGORIES = [
  { value: 1, label: 'Titular' },
  { value: 2, label: 'Coordinador' },
  { value: 3, label: 'Asistente' },
  { value: 4, label: 'Logística' },
]

const CUSTOMERS_DB = {
  1: {
    id: 1,
    tradeName: 'Eventos del Sol',
    legalName: 'García María Sol S.R.L.',
    corporateName: 'García María Sol S.R.L.',
    cuilCuit: '20-12345678-9',
    address: 'Av. Corrientes 1234, Piso 5',
    zipCode: '1043',
    city: 'Buenos Aires',
    instagram: '@eventosdelsol',
    enabled: true,
    companyCategory: { id: 1, name: 'Premium' },
    clients: [
      { id: 1, name: 'María', lastname: 'García', prefix: '11', contactNumber: '45678901', roleDescription: 'Contacto principal', email: 'maria@eventosdelsol.com', clientCategory: { id: 1, name: 'Titular' }, user: { id: 1 } },
      { id: 2, name: 'Lucas', lastname: 'Fernández', prefix: '11', contactNumber: '45678902', roleDescription: '', email: 'lucas@eventosdelsol.com', clientCategory: { id: 2, name: 'Coordinador' }, user: { id: 2 } },
      { id: 3, name: 'Sofía', lastname: 'Ruiz', prefix: '11', contactNumber: '45678903', roleDescription: 'Disponible por la tarde', email: 'sofia@eventosdelsol.com', clientCategory: { id: 3, name: 'Asistente' }, user: { id: 3 } },
    ],
  },
  2: {
    id: 2,
    tradeName: 'Fiestas JP',
    legalName: 'Pérez Juan Pablo S.A.',
    corporateName: 'Pérez Juan Pablo S.A.',
    cuilCuit: '27-23456789-0',
    address: 'Bv. San Juan 567',
    zipCode: '5000',
    city: 'Córdoba',
    instagram: '@fiestasjp',
    enabled: true,
    companyCategory: { id: 2, name: 'Regular' },
    clients: [
      { id: 1, name: 'Juan', lastname: 'Pérez', prefix: '351', contactNumber: '4567890', roleDescription: '', email: 'juan@fiestasjp.com', clientCategory: { id: 1, name: 'Titular' }, user: { id: 4 } },
    ],
  },
  3: {
    id: 3,
    tradeName: 'Catering Elegance',
    legalName: 'López Carolina E.I.R.L.',
    corporateName: 'López Carolina E.I.R.L.',
    cuilCuit: '20-34567890-1',
    address: 'Pellegrini 890',
    zipCode: '2000',
    city: 'Rosario',
    instagram: '@cateringelegance',
    enabled: true,
    companyCategory: { id: 1, name: 'Premium' },
    clients: [
      { id: 1, name: 'Carolina', lastname: 'López', prefix: '341', contactNumber: '5678901', roleDescription: '', email: 'carolina@cateringelegance.com', clientCategory: { id: 1, name: 'Titular' }, user: { id: 5 } },
      { id: 2, name: 'Martín', lastname: 'Díaz', prefix: '341', contactNumber: '5678902', roleDescription: 'Coordinar menú', email: 'martin@cateringelegance.com', clientCategory: { id: 2, name: 'Coordinador' }, user: { id: 6 } },
    ],
  },
  4: {
    id: 4,
    tradeName: 'Roberto Martínez',
    legalName: 'Martínez Roberto',
    corporateName: 'Martínez Roberto',
    cuilCuit: '23-45678901-2',
    address: 'San Martín 456',
    zipCode: '5500',
    city: 'Mendoza',
    instagram: '',
    enabled: true,
    companyCategory: { id: 3, name: 'Nuevo' },
    clients: [
      { id: 1, name: 'Roberto', lastname: 'Martínez', prefix: '261', contactNumber: '4567890', roleDescription: '', email: 'roberto.martinez@gmail.com', clientCategory: { id: 1, name: 'Titular' }, user: { id: 7 } },
    ],
  },
  5: {
    id: 5,
    tradeName: 'Bodas & Eventos',
    legalName: 'Fernández Ana S.A.S.',
    corporateName: 'Fernández Ana S.A.S.',
    cuilCuit: '27-56789012-3',
    address: 'Libertador 2345',
    zipCode: '1425',
    city: 'Buenos Aires',
    instagram: '@bodasyeventos',
    enabled: true,
    companyCategory: { id: 1, name: 'Premium' },
    clients: [
      { id: 1, name: 'Ana', lastname: 'Fernández', prefix: '11', contactNumber: '56789012', roleDescription: '', email: 'ana@bodasyeventos.com', clientCategory: { id: 1, name: 'Titular' }, user: { id: 8 } },
      { id: 2, name: 'Pedro', lastname: 'Romero', prefix: '11', contactNumber: '56789013', roleDescription: 'Coordinar entregas', email: 'pedro@bodasyeventos.com', clientCategory: { id: 4, name: 'Logística' }, user: { id: 9 } },
    ],
  },
  6: {
    id: 6,
    tradeName: 'DS Producciones',
    legalName: 'Sánchez Diego S.R.L.',
    corporateName: 'Sánchez Diego S.R.L.',
    cuilCuit: '20-67890123-4',
    address: 'Calle 7 nro 890',
    zipCode: '1900',
    city: 'La Plata',
    instagram: '@dsproducciones',
    enabled: true,
    companyCategory: { id: 2, name: 'Regular' },
    clients: [
      { id: 1, name: 'Diego', lastname: 'Sánchez', prefix: '221', contactNumber: '6789012', roleDescription: '', email: 'diego@dsproducciones.com', clientCategory: { id: 1, name: 'Titular' }, user: { id: 10 } },
    ],
  },
  7: {
    id: 7,
    tradeName: 'Laura Torres',
    legalName: 'Torres Laura Beatriz',
    corporateName: 'Torres Laura Beatriz',
    cuilCuit: '27-78901234-5',
    address: 'Av. Colón 1234',
    zipCode: '7600',
    city: 'Mar del Plata',
    instagram: '',
    enabled: true,
    companyCategory: { id: 3, name: 'Nuevo' },
    clients: [
      { id: 1, name: 'Laura', lastname: 'Torres', prefix: '223', contactNumber: '7890123', roleDescription: '', email: 'laura.torres@gmail.com', clientCategory: { id: 1, name: 'Titular' }, user: { id: 11 } },
    ],
  },
  8: {
    id: 8,
    tradeName: 'Eventos MR',
    legalName: 'Rodríguez Miguel S.A.',
    corporateName: 'Rodríguez Miguel S.A.',
    cuilCuit: '20-89012345-6',
    address: 'San Lorenzo 567',
    zipCode: '4000',
    city: 'Tucumán',
    instagram: '@eventosmr',
    enabled: true,
    companyCategory: { id: 2, name: 'Regular' },
    clients: [
      { id: 1, name: 'Miguel', lastname: 'Rodríguez', prefix: '381', contactNumber: '8901234', roleDescription: '', email: 'miguel@eventosmr.com', clientCategory: { id: 1, name: 'Titular' }, user: { id: 12 } },
    ],
  },
  9: {
    id: 9,
    tradeName: 'Wedding Planner PG',
    legalName: 'Gómez Patricia S.A.S.',
    corporateName: 'Gómez Patricia S.A.S.',
    cuilCuit: '27-90123456-7',
    address: 'Rivadavia 3456',
    zipCode: '1406',
    city: 'Buenos Aires',
    instagram: '@weddingplannerpg',
    enabled: true,
    companyCategory: { id: 1, name: 'Premium' },
    clients: [
      { id: 1, name: 'Patricia', lastname: 'Gómez', prefix: '11', contactNumber: '90123456', roleDescription: '', email: 'patricia@weddingpg.com', clientCategory: { id: 1, name: 'Titular' }, user: { id: 13 } },
      { id: 2, name: 'Daniela', lastname: 'Vega', prefix: '11', contactNumber: '90123457', roleDescription: '', email: 'daniela@weddingpg.com', clientCategory: { id: 3, name: 'Asistente' }, user: { id: 14 } },
    ],
  },
  10: {
    id: 10,
    tradeName: 'Fernando Castro',
    legalName: 'Castro Fernando Javier',
    corporateName: 'Castro Fernando Javier',
    cuilCuit: '20-01234567-8',
    address: 'Caseros 789',
    zipCode: '4400',
    city: 'Salta',
    instagram: '',
    enabled: true,
    companyCategory: { id: 3, name: 'Nuevo' },
    clients: [
      { id: 1, name: 'Fernando', lastname: 'Castro', prefix: '387', contactNumber: '0123456', roleDescription: '', email: 'fernando.castro@gmail.com', clientCategory: { id: 1, name: 'Titular' }, user: { id: 15 } },
    ],
  },
}

// ---- Sub-components ----

function CustomerHeader({ customer, onDelete }) {
  return (
    <div className="customer-detail__header">
      <h2 className="customer-detail__name">{customer.tradeName}</h2>
      <Button variant="outlined" color="error" size="md" icon={Trash2} onClick={onDelete}>
        Eliminar cliente
      </Button>
    </div>
  )
}

function CustomerFieldsSection({ fields, onChange }) {
  const fieldConfig = [
    { key: 'cuilCuit', label: 'CUIT/CUIL', placeholder: 'XX-XXXXXXXX-X' },
    { key: 'corporateName', label: 'Razón social', placeholder: 'Razón social' },
    { key: 'address', label: 'Dirección *', placeholder: 'Dirección' },
    { key: 'zipCode', label: 'Código postal *', placeholder: 'Código postal' },
    { key: 'city', label: 'Ciudad', placeholder: 'Ciudad' },
    { key: 'instagram', label: 'Instagram', placeholder: '@usuario' },
  ]

  return (
    <div className="customer-detail__fields">
      {fieldConfig.map((field) => (
        <div key={field.key} className="customer-detail__field-row">
          <span className="customer-detail__field-label">{field.label}</span>
          <Input
            variant="inline"
            value={fields[field.key]}
            placeholder={field.placeholder}
            onChange={(e) => onChange(field.key, e.target.value)}
            className="customer-detail__field-input"
          />
        </div>
      ))}
    </div>
  )
}

function CategoryRow({ categoryId, onCategoryChange, onManageCategories }) {
  return (
    <div className="customer-detail__field-row">
      <span className="customer-detail__field-label">Categoría</span>
      <div className="customer-detail__category-row">
        <Select
          value={categoryId}
          onChange={onCategoryChange}
          options={CATEGORIES}
          className="customer-detail__category-select"
        />
        <Button variant="outlined" color="neutral" size="md" icon={Settings2} onClick={onManageCategories}>
          Gestionar categorías
        </Button>
      </div>
    </div>
  )
}

function EditAgentModal({ isOpen, onClose, agent, onManageCategories, onConfirm, onDelete }) {
  const { form, setField: handleChange } = useFormWithReset(agent, (a) => ({
    name: a?.name || '',
    lastname: a?.lastname || '',
    prefix: a?.prefix || '',
    contactNumber: a?.contactNumber || '',
    roleDescription: a?.roleDescription || '',
    email: a?.email || '',
    companyId: '',
    clientCategoryId: a?.clientCategory?.id || '',
  }))

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="lg">
      <Modal.Header>
        <Modal.Title>Editar representante</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <div className="edit-user-modal__form">
          <div className="edit-user-modal__row">
            <Input
              label="Nombre"
              value={form.name}
              onChange={(e) => handleChange('name', e.target.value)}
              placeholder="Nombre"
            />
            <Input
              label="Apellido"
              value={form.lastname}
              onChange={(e) => handleChange('lastname', e.target.value)}
              placeholder="Apellido"
            />
          </div>
          <div className="edit-user-modal__row">
            <div className="edit-user-modal__phone">
              <Input
                label="Prefijo"
                value={form.prefix}
                onChange={(e) => handleChange('prefix', e.target.value)}
                placeholder="Ej: 11"
                className="edit-user-modal__prefix"
              />
              <Input
                label="Número de contacto"
                value={form.contactNumber}
                onChange={(e) => handleChange('contactNumber', e.target.value)}
                placeholder="Número"
              />
            </div>
            <Input
              label="Descripción del rol"
              value={form.roleDescription}
              onChange={(e) => handleChange('roleDescription', e.target.value)}
              placeholder="Descripción del rol"
            />
          </div>
          <div className="edit-user-modal__row">
            <Input
              label="Email"
              value={form.email}
              onChange={(e) => handleChange('email', e.target.value)}
              placeholder="Email"
            />
            <Select
              label="Empresa"
              value={form.companyId}
              onChange={(e) => handleChange('companyId', e.target.value)}
              options={COMPANIES}
              placeholder="Seleccionar empresa"
            />
          </div>
          <div className="edit-user-modal__row">
            <Select
              label="Categoría"
              value={form.clientCategoryId}
              onChange={(e) => handleChange('clientCategoryId', e.target.value)}
              options={AGENT_CATEGORIES}
              placeholder="Seleccionar categoría"
            />
            <div className="edit-user-modal__manage-btn">
              <Button variant="outlined" color="neutral" size="md" icon={Settings2} onClick={onManageCategories}>
                Gestionar categorías
              </Button>
            </div>
          </div>
        </div>
      </Modal.Body>
      <Modal.Footer align="between">
        <Button variant="outlined" color="error" size="md" icon={Trash2} onClick={onDelete}>
          Eliminar representante
        </Button>
        <div className="edit-user-modal__actions">
          <Button variant="outlined" color="secondary" size="md" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="filled" color="primary" size="md" icon={Check} onClick={onConfirm}>
            Confirmar
          </Button>
        </div>
      </Modal.Footer>
    </Modal>
  )
}

const getClientColumns = (onEdit) => [
  {
    key: 'name',
    header: 'Nombre',
    minWidth: '160px',
    render: (_, row) => `${row.name} ${row.lastname}`,
  },
  {
    key: 'clientCategory',
    header: 'Cargo',
    width: '150px',
    render: (value) => value?.name || '—',
  },
  { key: 'email', header: 'Email', minWidth: '200px' },
  {
    key: 'phone',
    header: 'Teléfono',
    width: '170px',
    render: (_, row) => row.prefix && row.contactNumber ? `${row.prefix} - ${row.contactNumber}` : '—',
  },
  {
    key: 'roleDescription',
    header: 'Rol',
    minWidth: '140px',
    render: (value, row) => (
      <div className="customer-detail__notes-cell">
        <span>{value || '—'}</span>
        <button
          className="customer-detail__notes-edit"
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onEdit(row)
          }}
        >
          <Pencil size={14} />
        </button>
      </div>
    ),
  },
]

// ---- Main Component ----

function CustomerDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const customer = CUSTOMERS_DB[id]

  const [fields, setFields] = useState(() => {
    if (!customer) return {}
    return {
      cuilCuit: customer.cuilCuit,
      corporateName: customer.corporateName,
      address: customer.address,
      zipCode: customer.zipCode,
      city: customer.city,
      instagram: customer.instagram,
    }
  })
  const [categoryId, setCategoryId] = useState(customer?.companyCategory?.id || '')
  const [showCategoriesModal, setShowCategoriesModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [editingAgent, setEditingAgent] = useState(null)

  if (!customer) {
    return (
      <div className="customer-detail">
        <BackButton to="/clientes" />
        <p>Cliente no encontrado</p>
      </div>
    )
  }

  const handleFieldChange = (key, value) => {
    setFields((prev) => ({ ...prev, [key]: value }))
  }

  return (
    <div className="customer-detail">
      {/* Back */}
      <BackButton to="/clientes" />

      {/* Card 1: Datos del cliente */}
      <Card padding={false}>
        <Card.Body className="customer-detail__body">
          <CustomerHeader customer={customer} onDelete={() => setShowDeleteModal(true)} />

          <CustomerFieldsSection fields={fields} onChange={handleFieldChange} />

          <CategoryRow
            categoryId={categoryId}
            onCategoryChange={(e) => setCategoryId(Number(e.target.value))}
            onManageCategories={() => setShowCategoriesModal(true)}
          />
        </Card.Body>
      </Card>

      {/* Card 2: Representantes (clients/agents) */}
      <Card padding={false}>
        <Card.Body className="customer-detail__body">
          <h3 className="customer-detail__contacts-title">Representantes</h3>
          <Table
            columns={getClientColumns((agent) => setEditingAgent(agent))}
            data={customer.clients}
            keyField="id"
          />
        </Card.Body>
      </Card>

      {/* Categories Modal */}
      <CategoriesModal
        isOpen={showCategoriesModal}
        onClose={() => setShowCategoriesModal(false)}
        initialCategories={MOCK_CATEGORIES}
        onSave={() => {}}
      />

      {/* Edit Agent Modal */}
      <EditAgentModal
        isOpen={!!editingAgent}
        onClose={() => setEditingAgent(null)}
        agent={editingAgent}
        onManageCategories={() => {
          setEditingAgent(null)
          setShowCategoriesModal(true)
        }}
        onConfirm={() => {
          setEditingAgent(null)
          toast.success('Representante actualizado correctamente')
        }}
        onDelete={() => {
          setEditingAgent(null)
          toast.success('Representante eliminado correctamente')
        }}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={() => {
          setShowDeleteModal(false)
          toast.success('Cliente eliminado correctamente')
          navigate('/clientes')
        }}
        message={<p>¿Estás seguro de que deseas eliminar a <strong>{customer.tradeName}</strong>? Esta acción no se puede deshacer.</p>}
      />
    </div>
  )
}

export default CustomerDetail
