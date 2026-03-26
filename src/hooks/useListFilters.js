import { useState } from 'react'

export function useListFilters(initialFilters) {
  const [filters, setFilters] = useState(initialFilters)
  const setFilter = (key, value) => setFilters(prev => ({ ...prev, [key]: value }))
  const clearFilters = () => setFilters(
    Object.fromEntries(Object.keys(initialFilters).map(k => [k, '']))
  )
  const hasFilters = Object.values(filters).some(v => !!v)
  return { filters, setFilter, clearFilters, hasFilters }
}
