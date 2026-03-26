const VARIANT_CLASS = {
  confirmado: 'status-badge--info',
  'pre-reserva': 'status-badge--warning',
  'en-proceso': 'status-badge--primary',
  entregado: 'status-badge--success',
  cancelado: 'status-badge--error',
  pendiente: 'status-badge--warning',
  pagado: 'status-badge--success',
  parcial: 'status-badge--info',
  premium: 'status-badge--primary',
  regular: 'status-badge--info',
  nuevo: 'status-badge--success',
  primary: 'status-badge--primary',
  warning: 'status-badge--warning',
  info: 'status-badge--info',
  success: 'status-badge--success',
  error: 'status-badge--error',
  neutral: 'status-badge--neutral',
  'pedido-listo': 'status-badge--success',
  finalizado: 'status-badge--neutral',
}

function StatusBadge({ variant = 'neutral', children, className = '' }) {
  const variantClass = VARIANT_CLASS[variant] || 'status-badge--neutral'

  return (
    <span className={`status-badge ${variantClass} ${className}`}>
      {children}
    </span>
  )
}

export default StatusBadge
