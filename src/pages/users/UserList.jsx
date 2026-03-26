import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useFormWithReset } from '@/hooks/useFormWithReset'
import {
  UserCog, CircleUserRound, Users, ShieldCheck, CircleAlert, Plus,
  Trash2, Settings2, Check,
} from 'lucide-react'
import CategoriesModal from '@/components/ui/CategoriesModal/CategoriesModal'
import SectionHeader from '@/components/layout/SectionHeader/SectionHeader'
import Card from '@/components/ui/Card/Card'
import Fab from '@/components/ui/Fab/Fab'
import Table from '@/components/ui/Table/Table'
import Modal from '@/components/ui/Modal/Modal'
import Input from '@/components/ui/Input/Input'
import Select from '@/components/ui/Select/Select'
import Button from '@/components/ui/Button/Button'
import useTableSort from '@/hooks/useTableSort'
import { useToast } from '@/hooks/useToast'

// ---- Mock Data ----

const COMPANIES = [
  { value: 'laura-crecente', label: 'LAURA CRECENTE' },
  { value: 'ambienta', label: 'AMBIENTA' },
  { value: 'vintaka-eventos', label: 'VINTAKA EVENTOS' },
  { value: 'zisha-rental', label: 'ZISHA RENTAL' },
  { value: 'borgia', label: 'BORGIA' },
  { value: 'cm-creaciones', label: 'CM CREACIONES' },
]

const USER_CATEGORIES = [
  { value: 'titular', label: 'Titular' },
  { value: 'coordinador', label: 'Coordinador' },
  { value: 'asistente', label: 'Asistente' },
  { value: 'logistica', label: 'Logística' },
]

const MOCK_CATEGORIES = [
  'Titular', 'Coordinador', 'Asistente', 'Logística', 'Gerente',
]

const USERS_WITHOUT_COMPANY = [
  { id: 1, email: 'johansalas@gmail.com', firstName: 'Johan', lastName: 'Salas', prefix: '', phoneNumber: '', notes: '', company: '', userCategory: '', lastConnection: null },
  { id: 2, email: 'antonella.brioccochi25@gmail.com', firstName: 'Antonella', lastName: 'Brioccochi', prefix: '', phoneNumber: '', notes: '', company: '', userCategory: '', lastConnection: null },
  { id: 3, email: 'sol.ceciliagauto@gmail.com', firstName: 'Sol Cecilia', lastName: 'Gauto', prefix: '', phoneNumber: '', notes: '', company: '', userCategory: '', lastConnection: null },
  { id: 4, email: 'jaqueline.rivdeneira66@gmail.com', firstName: 'Jaqueline', lastName: 'Rivdeneira', prefix: '', phoneNumber: '', notes: '', company: '', userCategory: '', lastConnection: null },
]

const USERS_WITH_COMPANY = [
  { id: 5, email: 'lauracervera@hotmail.com', firstName: 'Laura', lastName: 'Cervera', prefix: '11', phoneNumber: '45678901', notes: '', company: 'laura-crecente', userCategory: 'titular', lastConnection: '16/10/2025 - 21:31' },
  { id: 6, email: 'florencia.bonilla@hotmail.com', firstName: 'Florencia', lastName: 'Bonilla', prefix: '11', phoneNumber: '56789012', notes: '', company: 'ambienta', userCategory: 'titular', lastConnection: '04/01/2026 - 01:02' },
  { id: 7, email: 'espicalas@hotmail.com', firstName: 'Esperanza', lastName: 'Picalas', prefix: '11', phoneNumber: '67890123', notes: '', company: 'vintaka-eventos', userCategory: 'coordinador', lastConnection: '16/01/2026 - 22:00' },
  { id: 8, email: 'guillermoherranz@gmail.com', firstName: 'Guillermo', lastName: 'Herranz', prefix: '11', phoneNumber: '78901234', notes: '', company: 'zisha-rental', userCategory: 'titular', lastConnection: '19/01/2026 - 15:47' },
  { id: 9, email: 'cetflash3@gmail.com', firstName: 'Carlos', lastName: 'Torres', prefix: '11', phoneNumber: '89012345', notes: '', company: 'zisha-rental', userCategory: 'coordinador', lastConnection: '29/01/2026 - 01:55' },
  { id: 10, email: 'leomartins@gmail.com', firstName: 'Leonardo', lastName: 'Martins', prefix: '11', phoneNumber: '90123456', notes: '', company: 'zisha-rental', userCategory: 'asistente', lastConnection: '14/10/2025 - 20:43' },
  { id: 11, email: 'benjaescobar@gmail.com', firstName: 'Benjamín', lastName: 'Escobar', prefix: '11', phoneNumber: '01234567', notes: '', company: 'borgia', userCategory: 'titular', lastConnection: '21/01/2026 - 19:38' },
  { id: 12, email: 'celina.miloco@gmail.com', firstName: 'Celina', lastName: 'Miloco', prefix: '11', phoneNumber: '12345678', notes: '', company: 'cm-creaciones', userCategory: 'titular', lastConnection: '02/02/2026 - 13:44' },
]

const EMPLOYEES = []

const ADMINS = [
  { id: 13, email: 'hernan@zisha.com.ar', firstName: 'Hernán', lastName: 'Demartino', lastConnection: '01/02/2025 - 19:07' },
  { id: 14, email: 'juliana@zisha.com.ar', firstName: 'Juliana', lastName: 'Zanin', lastConnection: '17/10/2025 - 15:58' },
  { id: 15, email: 'agustina@zisha.com.ar', firstName: 'Agustina', lastName: 'Zivitz', lastConnection: null },
]

// ---- Columns ----

const COLUMNS_WITHOUT_COMPANY = [
  {
    key: 'fullName',
    header: 'Nombre',
    sortKey: 'fullName',
    minWidth: '200px',
    render: (_, row) => <span className="page-users__fullname">{row.firstName} {row.lastName}</span>,
  },
  {
    key: 'email',
    header: 'Usuario',
    sortKey: 'email',
    minWidth: '280px',
    render: (value) => <span className="page-users__email">{value}</span>,
  },
  {
    key: 'company',
    header: 'Empresa',
    minWidth: '200px',
    render: () => <span className="page-users__no-company">No Asignado</span>,
  },
  {
    key: 'lastConnection',
    header: 'Última conexión',
    width: '200px',
    render: () => <span className="page-users__no-connection">No ha iniciado sesión aún</span>,
  },
]

const COLUMNS_WITH_COMPANY = [
  {
    key: 'fullName',
    header: 'Nombre',
    sortKey: 'fullName',
    minWidth: '200px',
    render: (_, row) => <span className="page-users__fullname">{row.firstName} {row.lastName}</span>,
  },
  {
    key: 'email',
    header: 'Usuario',
    sortKey: 'email',
    minWidth: '280px',
    render: (value) => <span className="page-users__email">{value}</span>,
  },
  {
    key: 'company',
    header: 'Empresa',
    sortKey: 'company',
    minWidth: '200px',
    render: (value) => {
      const comp = COMPANIES.find((c) => c.value === value)
      return <span className="page-users__company">{comp ? comp.label : value}</span>
    },
  },
  {
    key: 'lastConnection',
    header: 'Última conexión',
    sortKey: 'lastConnection',
    width: '200px',
    render: (value) => <span className="page-users__connection">{value}</span>,
  },
]

const COLUMNS_ADMINS = [
  {
    key: 'fullName',
    header: 'Nombre',
    sortKey: 'fullName',
    minWidth: '200px',
    render: (_, row) => <span className="page-users__fullname">{row.firstName} {row.lastName}</span>,
  },
  {
    key: 'email',
    header: 'Usuario',
    sortKey: 'email',
    minWidth: '280px',
    render: (value) => <span className="page-users__email">{value}</span>,
  },
  {
    key: 'lastConnection',
    header: 'Última conexión',
    sortKey: 'lastConnection',
    width: '200px',
    render: (value, row) =>
      row.lastConnection ? (
        <span className="page-users__connection">{value}</span>
      ) : (
        <span className="page-users__no-connection">No ha iniciado sesión aún</span>
      ),
  },
]

// ---- Sub-components ----

function EditRepresentModal({ isOpen, onClose, user, onManageCategories, onConfirm, onDelete }) {
  const { form, setField: handleChange } = useFormWithReset(user, (u) => ({
    firstName: u?.firstName || '',
    lastName: u?.lastName || '',
    prefix: u?.prefix || '',
    phoneNumber: u?.phoneNumber || '',
    notes: u?.notes || '',
    email: u?.email || '',
    company: u?.company || '',
    userCategory: u?.userCategory || '',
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
              label="Nombre del representante"
              value={form.firstName}
              onChange={(e) => handleChange('firstName', e.target.value)}
              placeholder="Nombre"
            />
            <Input
              label="Apellido del representante"
              value={form.lastName}
              onChange={(e) => handleChange('lastName', e.target.value)}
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
                value={form.phoneNumber}
                onChange={(e) => handleChange('phoneNumber', e.target.value)}
                placeholder="Número"
              />
            </div>
            <Input
              label="Notas"
              value={form.notes}
              onChange={(e) => handleChange('notes', e.target.value)}
              placeholder="Notas"
            />
          </div>
          <div className="edit-user-modal__row">
            <Input
              label="Usuario"
              value={form.email}
              onChange={(e) => handleChange('email', e.target.value)}
              placeholder="Email"
            />
            <Select
              label="Empresa"
              value={form.company}
              onChange={(e) => handleChange('company', e.target.value)}
              options={COMPANIES}
              placeholder="Seleccionar empresa"
            />
          </div>
          <div className="edit-user-modal__row">
            <Select
              label="Categoría"
              value={form.userCategory}
              onChange={(e) => handleChange('userCategory', e.target.value)}
              options={USER_CATEGORIES}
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

function EditAdminModal({ isOpen, onClose, user, onConfirm, onDelete }) {
  const { form, setField: handleChange } = useFormWithReset(user, (u) => ({
    firstName: u?.firstName || '',
    lastName: u?.lastName || '',
    email: u?.email || '',
    newPassword: '',
    confirmPassword: '',
  }))

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="lg">
      <Modal.Header>
        <Modal.Title>Editar administrador</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <div className="edit-user-modal__form">
          <div className="edit-user-modal__row">
            <Input
              label="Nombre"
              value={form.firstName}
              onChange={(e) => handleChange('firstName', e.target.value)}
              placeholder="Nombre"
            />
            <Input
              label="Apellido"
              value={form.lastName}
              onChange={(e) => handleChange('lastName', e.target.value)}
              placeholder="Apellido"
            />
          </div>
          <Input
            label="Email"
            value={form.email}
            onChange={(e) => handleChange('email', e.target.value)}
            placeholder="Email"
          />
          <div className="edit-user-modal__row">
            <Input
              label="Nueva contraseña"
              type="password"
              value={form.newPassword}
              onChange={(e) => handleChange('newPassword', e.target.value)}
              placeholder="Nueva contraseña"
            />
            <Input
              label="Confirmar nueva contraseña"
              type="password"
              value={form.confirmPassword}
              onChange={(e) => handleChange('confirmPassword', e.target.value)}
              placeholder="Confirmar contraseña"
            />
          </div>
        </div>
      </Modal.Body>
      <Modal.Footer align="between">
        <Button variant="outlined" color="error" size="md" icon={Trash2} onClick={onDelete}>
          Eliminar administrador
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

function UserSection({ icon: Icon, title, children, variant = 'default' }) {
  const iconColorClass = variant === 'warning' ? 'page-users__section-icon--warning' : ''

  return (
    <div className="page-users__section">
      <div className="page-users__section-header">
        <div className={`page-users__section-icon ${iconColorClass}`}>
          <Icon size={20} />
        </div>
        <h2 className="page-users__section-title">{title}</h2>
      </div>
      <Card padding={false} className="page-users__section-card">
        {children}
      </Card>
    </div>
  )
}

function EmptyState({ message }) {
  return (
    <div className="page-users__empty">
      <p className="page-users__empty-text">{message}</p>
    </div>
  )
}

function SortableTable({ users, columns, onRowClick }) {
  const { sortedItems, sortConfig, toggleSort } = useTableSort(users)

  return (
    <Table
      columns={columns}
      data={sortedItems}
      sortConfig={sortConfig}
      onSort={toggleSort}
      onRowClick={onRowClick}
    />
  )
}

// ---- Main Component ----

function UserList() {
  const navigate = useNavigate()
  const toast = useToast()
  const [editingRepresent, setEditingRepresent] = useState(null)
  const [editingAdmin, setEditingAdmin] = useState(null)
  const [showCategoriesModal, setShowCategoriesModal] = useState(false)

  return (
    <div className="page-users">
      <SectionHeader
        icon={UserCog}
        title="Usuarios"
        subtitle="Gestionar usuarios, empleados y administradores del sistema."
      />

      <div className="page-users__content">
        <UserSection
          icon={CircleAlert}
          title="Usuarios sin empresa asignada"
          variant="warning"
        >
          <SortableTable
            users={USERS_WITHOUT_COMPANY}
            columns={COLUMNS_WITHOUT_COMPANY}
            onRowClick={(row) => setEditingRepresent(row)}
          />
        </UserSection>

        <UserSection icon={CircleUserRound} title="Usuarios">
          <SortableTable
            users={USERS_WITH_COMPANY}
            columns={COLUMNS_WITH_COMPANY}
            onRowClick={(row) => setEditingRepresent(row)}
          />
        </UserSection>

        <UserSection icon={Users} title="Empleados zisha">
          {EMPLOYEES.length === 0 ? (
            <EmptyState message="Lo sentimos, aún no hay administradores disponibles." />
          ) : (
            <SortableTable
              users={EMPLOYEES}
              columns={COLUMNS_ADMINS}
              onRowClick={(row) => setEditingAdmin(row)}
            />
          )}
        </UserSection>

        <UserSection icon={ShieldCheck} title="Admins">
          <SortableTable
            users={ADMINS}
            columns={COLUMNS_ADMINS}
            onRowClick={(row) => setEditingAdmin(row)}
          />
        </UserSection>
      </div>

      {/* Edit Representante Modal */}
      <EditRepresentModal
        isOpen={!!editingRepresent}
        onClose={() => setEditingRepresent(null)}
        user={editingRepresent}
        onManageCategories={() => {
          setEditingRepresent(null)
          setShowCategoriesModal(true)
        }}
        onConfirm={() => {
          setEditingRepresent(null)
          toast.success('Representante actualizado correctamente')
        }}
        onDelete={() => {
          setEditingRepresent(null)
          toast.success('Representante eliminado correctamente')
        }}
      />

      {/* Edit Admin Modal */}
      <EditAdminModal
        isOpen={!!editingAdmin}
        onClose={() => setEditingAdmin(null)}
        user={editingAdmin}
        onConfirm={() => {
          setEditingAdmin(null)
          toast.success('Administrador actualizado correctamente')
        }}
        onDelete={() => {
          setEditingAdmin(null)
          toast.success('Administrador eliminado correctamente')
        }}
      />

      {/* Categories Modal */}
      <CategoriesModal
        isOpen={showCategoriesModal}
        onClose={() => setShowCategoriesModal(false)}
        initialCategories={MOCK_CATEGORIES}
        onSave={() => {}}
      />

      <Fab icon={Plus} color="primary" onClick={() => navigate('/usuarios/crear')}>
        Agregar admin o empleado
      </Fab>
    </div>
  )
}

export default UserList
