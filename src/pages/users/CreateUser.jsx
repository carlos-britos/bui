import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, Eye, EyeOff, Check, X } from 'lucide-react'
import Card from '@/components/ui/Card/Card'
import Input from '@/components/ui/Input/Input'
import Select from '@/components/ui/Select/Select'
import Button from '@/components/ui/Button/Button'
import { useFormValidation } from '@/hooks/useFormValidation'
import { useToast } from '@/hooks/useToast'
import logoLight from '@/assets/images/logo/logo-light.png'

const ROLE_OPTIONS = [
  { value: 'admin', label: 'Administrador' },
  { value: 'employee', label: 'Empleado' },
]

const PASSWORD_RULES = [
  { key: 'minLength', label: 'Al menos 8 caracteres', test: (pw) => pw.length >= 8 },
  { key: 'lowercase', label: 'Al menos una letra minúscula', test: (pw) => /[a-z]/.test(pw) },
  { key: 'uppercase', label: 'Al menos una letra mayúscula', test: (pw) => /[A-Z]/.test(pw) },
  { key: 'number', label: 'Al menos un número', test: (pw) => /\d/.test(pw) },
  { key: 'special', label: 'Al menos un carácter especial', test: (pw) => /[^A-Za-z0-9]/.test(pw) },
]

function PasswordInput({ label, value, onChange, placeholder }) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="create-user__password-field">
      <Input
        label={label}
        type={visible ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
      />
      <button
        type="button"
        className="create-user__eye-toggle"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
      >
        {visible ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  )
}

function PasswordChecklist({ password }) {
  return (
    <div className="create-user__checklist">
      <p className="create-user__checklist-title">
        La contraseña debe cumplir con las siguientes condiciones:
      </p>
      <ul className="create-user__checklist-list">
        {PASSWORD_RULES.map((rule) => {
          const passed = rule.test(password)
          return (
            <li
              key={rule.key}
              className={`create-user__checklist-item ${passed ? 'create-user__checklist-item--pass' : 'create-user__checklist-item--fail'}`}
            >
              {passed ? <Check size={16} /> : <X size={16} />}
              <span>{rule.label}</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

const VALIDATION_RULES = {
  role: { required: true, message: 'Selecciona un rol' },
  firstName: { required: true, message: 'El nombre es obligatorio' },
  lastName: { required: true, message: 'El apellido es obligatorio' },
  email: {
    required: true,
    message: 'El email es obligatorio',
    validate: (v) => {
      if (!v) return 'El email es obligatorio'
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Email inválido'
      return null
    },
  },
  password: {
    required: true,
    message: 'La contraseña es obligatoria',
    validate: (v) => {
      if (!v) return 'La contraseña es obligatoria'
      if (v.length < 8) return 'Mínimo 8 caracteres'
      return null
    },
  },
}

function CreateUser() {
  const navigate = useNavigate()
  const toast = useToast()
  const [form, setForm] = useState({
    role: '',
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const { errors, validateAll, clearError } = useFormValidation(VALIDATION_RULES)

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    clearError(key)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const { hasErrors } = validateAll(form)
    if (hasErrors) return
    toast.success('Usuario creado correctamente')
    navigate('/usuarios')
  }

  return (
    <div className="create-user">
      <button
        className="create-user__back"
        onClick={() => navigate('/usuarios')}
      >
        <ChevronLeft size={18} />
        Volver
      </button>

      <Card className="create-user__card">
        <form onSubmit={handleSubmit} className="create-user__form">
          <div className="create-user__logo">
            <img src={logoLight} alt="Zisha Rental" className="create-user__logo-img" />
          </div>

          <div className="create-user__heading">
            <h2 className="create-user__title">Crear nuevo usuario</h2>
            <p className="create-user__subtitle">Selecciona el rol y completa la información</p>
          </div>

          <Select
            value={form.role}
            onChange={(e) => handleChange('role', e.target.value)}
            options={ROLE_OPTIONS}
            placeholder="Selecciona un rol"
            error={errors.role}
          />

          <Input
            label="Nombre"
            value={form.firstName}
            onChange={(e) => handleChange('firstName', e.target.value)}
            placeholder="Ingresa el nombre"
            error={errors.firstName}
          />

          <Input
            label="Apellido"
            value={form.lastName}
            onChange={(e) => handleChange('lastName', e.target.value)}
            placeholder="Ingresa el apellido"
            error={errors.lastName}
          />

          <Input
            label="Email"
            type="email"
            value={form.email}
            onChange={(e) => handleChange('email', e.target.value)}
            placeholder="Ingresa el Email"
            error={errors.email}
          />

          <PasswordInput
            label="Contraseña"
            value={form.password}
            onChange={(e) => handleChange('password', e.target.value)}
            placeholder="Ingresa la contraseña"
          />

          <PasswordChecklist password={form.password} />

          <PasswordInput
            label="Repetir contraseña"
            value={form.confirmPassword}
            onChange={(e) => handleChange('confirmPassword', e.target.value)}
            placeholder="Repetir la contraseña"
          />

          <div className="create-user__actions">
            <Button
              type="submit"
              variant="filled"
              color="primary"
              size="md"
            >
              Crear usuario
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}

export default CreateUser
