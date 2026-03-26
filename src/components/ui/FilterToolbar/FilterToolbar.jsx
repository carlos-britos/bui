import Button from '@/components/ui/Button/Button'

function FilterToolbar({ children, onClear, showClear = true }) {
  return (
    <div className="filter-toolbar">
      {children}
      {showClear && (
        <Button variant="outlined" color="primary" onClick={onClear}>
          Limpiar filtros
        </Button>
      )}
    </div>
  )
}

function FilterField({ children, className = '' }) {
  return (
    <div className={`filter-toolbar__field ${className}`}>
      {children}
    </div>
  )
}

function FilterGroup({ children }) {
  return <div className="filter-toolbar__group">{children}</div>
}

FilterToolbar.Field = FilterField
FilterToolbar.Group = FilterGroup

export default FilterToolbar
