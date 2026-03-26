import { ArrowUpAZ, ArrowDownAZ, ArrowUpDown } from 'lucide-react'

function SortButton({ sortConfig, columnKey, onSort }) {
  const isActive = sortConfig.key === columnKey
  const Icon = !isActive ? ArrowUpDown : sortConfig.direction === 'asc' ? ArrowUpAZ : ArrowDownAZ
  const title = !isActive
    ? 'Ordenar A-Z'
    : sortConfig.direction === 'asc'
    ? 'Ordenar Z-A'
    : 'Quitar orden'

  return (
    <button
      type="button"
      className={`table__sort-button ${isActive ? 'table__sort-button--active' : ''}`}
      onClick={() => onSort(columnKey)}
      title={title}
    >
      <Icon size={14} />
    </button>
  )
}

function Table({
  columns,
  data,
  keyField = 'id',
  sortConfig,
  onSort,
  onRowClick,
  renderBody,
  footerRow,
  className = '',
  tableClassName = '',
}) {
  const renderHeader = () => (
    <thead>
      <tr>
        {columns.map((col) => {
          const style = {}
          if (col.width) style.width = col.width
          if (col.minWidth) style.minWidth = col.minWidth

          const alignClass = col.align === 'center'
            ? 'table__th--center'
            : col.align === 'right'
            ? 'table__th--right'
            : ''

          return (
            <th
              key={col.key}
              className={`table__th ${alignClass} ${col.headerClassName || ''}`}
              style={style}
            >
              {col.sortKey && sortConfig && onSort ? (
                <div className="table__th-sortable">
                  {col.header}
                  <SortButton sortConfig={sortConfig} columnKey={col.sortKey} onSort={onSort} />
                </div>
              ) : (
                col.header
              )}
            </th>
          )
        })}
      </tr>
    </thead>
  )

  const renderDefaultBody = () => (
    <tbody>
      {data.map((row) => (
        <tr
          key={row[keyField]}
          className={`table__row ${onRowClick ? 'table__row--clickable' : ''}`}
          onClick={onRowClick ? () => onRowClick(row) : undefined}
        >
          {columns.map((col) => {
            const alignClass = col.align === 'center'
              ? 'table__td--center'
              : col.align === 'right'
              ? 'table__td--right'
              : ''

            return (
              <td
                key={col.key}
                className={`table__td ${alignClass} ${col.cellClassName || ''}`}
              >
                {col.render ? col.render(row[col.key], row) : row[col.key]}
              </td>
            )
          })}
        </tr>
      ))}
    </tbody>
  )

  const renderFooter = () => {
    if (!footerRow) return null
    return (
      <tfoot>
        <tr className="table__footer-row">
          {columns.map((col) => {
            const alignClass = col.align === 'center'
              ? 'table__td--center'
              : col.align === 'right'
              ? 'table__td--right'
              : ''
            return (
              <td key={col.key} className={`table__td table__td--footer ${alignClass}`}>
                {footerRow[col.key] ?? ''}
              </td>
            )
          })}
        </tr>
      </tfoot>
    )
  }

  return (
    <div className={`table__wrapper ${className}`}>
      <table className={`table ${tableClassName}`}>
        {renderHeader()}
        {renderBody ? renderBody(data) : renderDefaultBody()}
        {renderFooter()}
      </table>
    </div>
  )
}

export default Table
