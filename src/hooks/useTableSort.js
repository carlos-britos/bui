import { useState } from 'react'

function useTableSort(items) {
  const [sortConfig, setSortConfig] = useState({ key: null, direction: null })

  const toggleSort = (key) => {
    setSortConfig((prev) => {
      if (prev.key !== key) return { key, direction: 'asc' }
      if (prev.direction === 'asc') return { key, direction: 'desc' }
      return { key: null, direction: null }
    })
  }

  const resetSort = () => {
    setSortConfig({ key: null, direction: null })
  }

  const getNestedValue = (obj, path) =>
    path.split('.').reduce((val, key) => val?.[key], obj)

  const sortedItems = sortConfig.key
    ? [...items].sort((a, b) => {
        const aVal = getNestedValue(a, sortConfig.key) || ''
        const bVal = getNestedValue(b, sortConfig.key) || ''
        const cmp = String(aVal).localeCompare(String(bVal), 'es')
        return sortConfig.direction === 'asc' ? cmp : -cmp
      })
    : items

  return { sortedItems, sortConfig, toggleSort, resetSort }
}

export default useTableSort
