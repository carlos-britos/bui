import Button from '@/components/ui/Button/Button'

function EmptyState({ icon: Icon, title, description, onAction, actionLabel = 'Limpiar filtros', actionVariant = 'outlined' }) {
  return (
    <div className="empty-state">
      {Icon && (
        <div className="empty-state__icon">
          <Icon size={64} strokeWidth={1.5} />
        </div>
      )}
      <h3 className="empty-state__title">{title}</h3>
      {description && (
        <p className="empty-state__description">{description}</p>
      )}
      {onAction && (
        <Button variant={actionVariant} color="primary" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  )
}

export default EmptyState
