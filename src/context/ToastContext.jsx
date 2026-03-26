import { useState, useCallback } from 'react'
import { ToastContext } from './toastContextDef'

let toastCounter = 0

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const addToast = useCallback(({ message, variant = 'info', duration = 4000 }) => {
    const id = ++toastCounter
    setToasts((prev) => [...prev, { id, message, variant, duration }])
    if (duration > 0) {
      setTimeout(() => removeToast(id), duration)
    }
    return id
  }, [removeToast])

  const success = useCallback((message, duration) => addToast({ message, variant: 'success', duration }), [addToast])
  const error = useCallback((message, duration) => addToast({ message, variant: 'error', duration }), [addToast])
  const warning = useCallback((message, duration) => addToast({ message, variant: 'warning', duration }), [addToast])
  const info = useCallback((message, duration) => addToast({ message, variant: 'info', duration }), [addToast])

  const value = { toasts, addToast, removeToast, success, error, warning, info }

  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>
}
