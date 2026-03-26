import { X, Circle, Check } from 'lucide-react'

const ICONS = [X, Circle, Check]
const STATE_CLASSES = ['tristate-icon--0', 'tristate-icon--1', 'tristate-icon--2']

function TristateIcon({ value = 0, onChange, disabled = false }) {
  const Icon = ICONS[value] || ICONS[0]
  const stateClass = STATE_CLASSES[value] || STATE_CLASSES[0]

  const handleClick = (e) => {
    e.stopPropagation()
    if (disabled) return
    const next = (value + 1) % 3
    onChange?.(next)
  }

  return (
    <button
      type="button"
      className={`tristate-icon ${stateClass}${disabled ? ' tristate-icon--disabled' : ''}`}
      onClick={handleClick}
      aria-label={`Estado: ${value === 0 ? 'No' : value === 1 ? 'Parcial' : 'OK'}`}
    >
      <Icon size={14} strokeWidth={2.5} />
    </button>
  )
}

export default TristateIcon
