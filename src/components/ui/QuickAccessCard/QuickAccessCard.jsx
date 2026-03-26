import { Link } from 'react-router-dom'

function QuickAccessCard({ icon, title, description, to = '#' }) {
  const IconComponent = icon

  return (
    <Link to={to} className="quick-access-card">
      <div className="quick-access-card__icon">
        <IconComponent size={24} strokeWidth={1.5} />
      </div>
      <div className="quick-access-card__content">
        <h3 className="quick-access-card__title">{title}</h3>
        <p className="quick-access-card__description">{description}</p>
      </div>
    </Link>
  )
}

export default QuickAccessCard
