function DataRow({ label, value, variant, className }) {
  const classes = [
    'data-row',
    variant && `data-row--${variant}`,
    className,
  ].filter(Boolean).join(' ')

  return (
    <div className={classes}>
      <span className="data-row__label">{label}</span>
      <span className="data-row__value">{value}</span>
    </div>
  )
}

function DataRowGroup({ children, className }) {
  return (
    <div className={`data-row-group ${className || ''}`}>
      {children}
    </div>
  )
}

function DataRowDivider() {
  return <div className="data-row__divider" />
}

DataRow.Group = DataRowGroup
DataRow.Divider = DataRowDivider

export default DataRow
