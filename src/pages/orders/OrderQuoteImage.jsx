import { forwardRef } from 'react'
import { formatPrice, formatDate, formatNumber } from '@/utils/formatters'

const HORARIOS_TEXT = [
  'HORARIOS DE ENTREGA DE LUNES A SÁBADO DE 8 A 16 HS',
  'HORARIOS DE RETIRO EN DEPÓSITO DE LUNES A VIERNES DE 9 A 13, SÁBADOS PREVIA COORDINACIÓN',
  'RETIROS, ARMADOS O DESARMADOS FUERA DE HORARIO, MADRUGADA, DOMINGO O FERIADO, SE COTIZA APARTE',
]

const OrderQuoteImage = forwardRef(function OrderQuoteImage({ data }, ref) {
  const {
    orderId,
    company,
    locality,
    place,
    startDate,
    endDate,
    deliveryMethod,
    orderLines,
    totalPrice,
    shippingCost,
    calculateIva,
    ivaAmount,
  } = data

  const today = new Date().toLocaleDateString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })

  const grandTotal = totalPrice + shippingCost + (calculateIva ? ivaAmount : 0)

  return (
    <div ref={ref} className="order-quote" aria-hidden="true">
      {/* Header */}
      <div className="order-quote__header">
        <div className="order-quote__brand">
          <div className="order-quote__logo">ZISHA</div>
          <div className="order-quote__brand-sub">RENTAL &amp; EVENTOS</div>
        </div>
        <div className="order-quote__meta">
          <div className="order-quote__meta-item">
            <span className="order-quote__meta-label">Presupuesto</span>
            <span className="order-quote__meta-value">#{orderId}</span>
          </div>
          <div className="order-quote__meta-item">
            <span className="order-quote__meta-label">Fecha emisión</span>
            <span className="order-quote__meta-value">{today}</span>
          </div>
        </div>
      </div>

      {/* Client info */}
      <div className="order-quote__client">
        <div className="order-quote__section-title">Datos del cliente</div>
        <div className="order-quote__client-grid">
          <div className="order-quote__info-row">
            <span className="order-quote__info-label">Empresa:</span>
            <span className="order-quote__info-value">{company || '—'}</span>
          </div>
          <div className="order-quote__info-row">
            <span className="order-quote__info-label">Localidad:</span>
            <span className="order-quote__info-value">{locality || '—'}</span>
          </div>
          <div className="order-quote__info-row">
            <span className="order-quote__info-label">Lugar:</span>
            <span className="order-quote__info-value">{place || '—'}</span>
          </div>
          <div className="order-quote__info-row">
            <span className="order-quote__info-label">Fecha:</span>
            <span className="order-quote__info-value">
              {formatDate(startDate)}
              {endDate && endDate !== startDate && ` — ${formatDate(endDate)}`}
            </span>
          </div>
          <div className="order-quote__info-row">
            <span className="order-quote__info-label">Entrega:</span>
            <span className="order-quote__info-value">{deliveryMethod || '—'}</span>
          </div>
        </div>
      </div>

      {/* Products table */}
      <div className="order-quote__products">
        <div className="order-quote__section-title">Detalle de productos</div>
        <table className="order-quote__table">
          <thead>
            <tr>
              <th className="order-quote__th order-quote__th--qty">Cant.</th>
              <th className="order-quote__th order-quote__th--product">Producto</th>
              <th className="order-quote__th order-quote__th--char">Característica</th>
              <th className="order-quote__th order-quote__th--price">P. Unitario</th>
              <th className="order-quote__th order-quote__th--total">Total</th>
            </tr>
          </thead>
          <tbody>
            {orderLines.map((line) => (
              <tr key={line.id} className="order-quote__tr">
                <td className="order-quote__td order-quote__td--qty">{formatNumber(line.quantity)}</td>
                <td className="order-quote__td order-quote__td--product">{line.productName}</td>
                <td className="order-quote__td order-quote__td--char">{line.productCharacteristic?.name || '—'}</td>
                <td className="order-quote__td order-quote__td--price">{formatPrice(line.unitPrice)}</td>
                <td className="order-quote__td order-quote__td--total">{formatPrice(line.totalOrderLinePrice)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Totals */}
      <div className="order-quote__totals">
        <div className="order-quote__totals-row">
          <span>Subtotal</span>
          <span>{formatPrice(totalPrice)}</span>
        </div>
        {shippingCost > 0 && (
          <div className="order-quote__totals-row">
            <span>Envío</span>
            <span>{formatPrice(shippingCost)}</span>
          </div>
        )}
        {calculateIva && (
          <div className="order-quote__totals-row">
            <span>IVA (21%)</span>
            <span>{formatPrice(ivaAmount)}</span>
          </div>
        )}
        <div className="order-quote__totals-row order-quote__totals-row--grand">
          <span>TOTAL</span>
          <span>{formatPrice(grandTotal)}</span>
        </div>
      </div>

      {/* Horarios */}
      <div className="order-quote__horarios">
        <div className="order-quote__section-title">Horarios</div>
        <ul className="order-quote__horarios-list">
          {HORARIOS_TEXT.map((text, i) => (
            <li key={i}>{text}</li>
          ))}
        </ul>
      </div>

      {/* Footer */}
      <div className="order-quote__footer">
        <span>*En caso de solicitar factura se deberá contemplar el IVA.</span>
      </div>
    </div>
  )
})

export default OrderQuoteImage
