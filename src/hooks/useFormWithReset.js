import { useState } from 'react'

export function useFormWithReset(entity, mapEntityToForm) {
  const [form, setForm] = useState(() => mapEntityToForm(entity))
  const [prevEntity, setPrevEntity] = useState(entity)

  if (entity !== prevEntity) {
    setPrevEntity(entity)
    if (entity) setForm(mapEntityToForm(entity))
  }

  const setField = (key, value) => setForm(prev => ({ ...prev, [key]: value }))
  return { form, setForm, setField }
}
