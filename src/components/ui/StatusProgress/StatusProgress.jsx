import { Check, X } from 'lucide-react'
import Tooltip from '@/components/ui/Tooltip/Tooltip'

const STEPS = [
  { key: 'borrador', label: 'Borrador', variant: 'neutral', tooltip: 'Pedido en edición, aún no fue enviado al cliente' },
  { key: 'pre_reserva', label: 'Pre-reserva', variant: 'warning', tooltip: 'Reserva tentativa pendiente de confirmación' },
  { key: 'evento_confirmado', label: 'Confirmado', variant: 'success', tooltip: 'El evento fue confirmado y los productos están reservados' },
]

function StatusProgress({ status, cancelled = false }) {
  const currentIndex = STEPS.findIndex((s) => s.key === status)
  // If status not found in STEPS (e.g. en_proceso), find closest match
  const resolvedIndex = currentIndex >= 0 ? currentIndex : 0

  // The active variant comes from the current step (or error if cancelled)
  const activeVariant = cancelled ? 'error' : STEPS[resolvedIndex]?.variant || 'neutral'

  return (
    <div className="status-progress" data-variant={activeVariant}>
      <div className="status-progress__track" />
      {STEPS.map((step, i) => {
        const isCompleted = i < resolvedIndex
        const isCurrent = i === resolvedIndex
        const isCancelled = cancelled && isCurrent
        const isFuture = i > resolvedIndex

        let stepClass = 'status-progress__step'
        if (isCompleted) stepClass += ' status-progress__step--completed'
        if (isCurrent && !cancelled) stepClass += ' status-progress__step--current'
        if (isCancelled) stepClass += ' status-progress__step--cancelled'
        if (isFuture) stepClass += ' status-progress__step--future'

        return (
          <Tooltip key={step.key} text={step.tooltip} position="bottom">
            <div className={stepClass}>
              <div className="status-progress__circle">
                {isCompleted && <Check size={14} strokeWidth={3} />}
                {isCancelled && <X size={14} strokeWidth={3} />}
              </div>
              <span className="status-progress__label">{step.label}</span>
            </div>
          </Tooltip>
        )
      })}
    </div>
  )
}

export default StatusProgress
