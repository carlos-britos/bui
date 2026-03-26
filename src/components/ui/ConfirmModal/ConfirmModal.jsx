import { AlertTriangle } from 'lucide-react'
import Modal from '@/components/ui/Modal/Modal'
import Button from '@/components/ui/Button/Button'

function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirmar eliminación',
  message,
  confirmLabel = 'Eliminar',
  confirmColor = 'error',
  cancelLabel = 'Cancelar',
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} size="xs">
      <Modal.Header>
        <Modal.Title>{title}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <div className="confirm-modal__body">
          <AlertTriangle size={24} className="confirm-modal__icon" />
          <div className="confirm-modal__text">
            {typeof message === 'string' ? <p>{message}</p> : message}
          </div>
        </div>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="outlined" color="secondary" onClick={onClose}>
          {cancelLabel}
        </Button>
        <Button variant="filled" color={confirmColor} onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </Modal.Footer>
    </Modal>
  )
}

export default ConfirmModal
