/**
 * Formatea un valor numérico con separador de miles en formato argentino.
 * @param {number} value
 * @returns {string}
 */
export const formatNumber = (value) =>
  value.toLocaleString('es-AR')

/**
 * Formatea un valor numérico como precio en formato argentino.
 * @param {number} value
 * @returns {string}
 */
export const formatPrice = (value) =>
  `$ ${formatNumber(value)}`

/**
 * Formatea una fecha ISO a dd/mm/yyyy en formato argentino.
 * @param {string} isoString
 * @returns {string}
 */
export const formatDate = (isoString) => {
  if (!isoString) return '—'
  const [year, month, day] = isoString.slice(0, 10).split('-')
  return `${day}/${month}/${year}`
}
