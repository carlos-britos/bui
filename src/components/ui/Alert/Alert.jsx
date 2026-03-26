import { Info, AlertTriangle, CheckCircle, AlertCircle } from 'lucide-react'

const DEFAULT_ICONS = {
  info: Info,
  warning: AlertTriangle,
  success: CheckCircle,
  error: AlertCircle,
  neutral: Info,
}

function Alert({ variant = 'info', icon, noIcon = false, children, className = '' }) {
  const Icon = icon === undefined ? DEFAULT_ICONS[variant] : icon

  const classes = [
    'alert',
    `alert--${variant}`,
    className,
  ].filter(Boolean).join(' ')

  return (
    <div className={classes} role="alert">
      {!noIcon && Icon && <Icon size={18} className="alert__icon" />}
      <div className="alert__content">{children}</div>
    </div>
  )
}

export default Alert
