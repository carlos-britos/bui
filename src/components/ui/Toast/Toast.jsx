import { createPortal } from 'react-dom'
import { CheckCircle, AlertCircle, AlertTriangle, Info, X } from 'lucide-react'
import { useToast } from '@/hooks/useToast'

const VARIANT_ICONS = {
  success: CheckCircle,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
}

function ToastItem({ toast, onClose }) {
  const Icon = VARIANT_ICONS[toast.variant] || Info

  return (
    <div className={`toast toast--${toast.variant}`} role="alert">
      <Icon size={18} className="toast__icon" />
      <span className="toast__message">{toast.message}</span>
      <button type="button" className="toast__close" onClick={() => onClose(toast.id)}>
        <X size={16} />
      </button>
    </div>
  )
}

export function ToastContainer() {
  const { toasts, removeToast } = useToast()

  if (toasts.length === 0) return null

  return createPortal(
    <div className="toast-container">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onClose={removeToast} />
      ))}
    </div>,
    document.body
  )
}
