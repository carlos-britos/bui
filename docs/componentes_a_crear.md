# Componentes y hooks a crear — Patrones repetidos detectados

## Contexto

El proyecto tiene un buen design system base (Button, Card, Modal, Table, FilterToolbar, etc.), pero a nivel de *páginas* hay patrones de JSX y lógica que se repiten de forma idéntica en múltiples archivos. Extraerlos mejora la mantenibilidad y reduce código duplicado sin sobre-ingenierizar.

Priorizado por **cantidad de ocurrencias reales verificadas** y **volumen de código eliminado**.

---

## 1. Hook `useClickOutside` (4 ocurrencias)

**Problema:** El mismo bloque `useEffect` + `handleClickOutside` + `mousedown` se repite textualmente en:
- `src/pages/products/ProductDetail.jsx:836-845`
- `src/pages/events/EventList.jsx:341-350` (StatusDropdown)
- `src/pages/events/EventList.jsx:700-709` (VehicleMultiSelect)
- `src/components/ui/Modal/Modal.jsx:33-44`

**Crear:** `src/hooks/useClickOutside.js`

```js
export function useClickOutside(ref, handler, enabled = true) {
  useEffect(() => {
    if (!enabled) return
    const listener = (e) => {
      if (ref.current && !ref.current.contains(e.target)) handler()
    }
    document.addEventListener('mousedown', listener)
    return () => document.removeEventListener('mousedown', listener)
  }, [ref, handler, enabled])
}
```

**Refactor en:** los 4 archivos listados arriba.

---

## 2. Hook `useListFilters` (7 páginas)

**Problema:** Todas las páginas de listado repiten el mismo patrón:
```js
const [searchTerm, setSearchTerm] = useState('')
const [selectedCategory, setSelectedCategory] = useState('')
const hasFilters = !!(searchTerm || selectedCategory)
const handleClearFilters = () => { setSearchTerm(''); setSelectedCategory('') }
```

**Archivos afectados:**
- `src/pages/products/ProductList.jsx:320-350`
- `src/pages/customers/CustomerList.jsx:141-158`
- `src/pages/orders/OrderList.jsx:252-276`
- `src/pages/payments/PaymentList.jsx:486-506`
- `src/pages/prices/PriceList.jsx:719-735`
- `src/pages/events/EventList.jsx:996-1038`
- `src/pages/orders/OrderDetail.jsx:574-575` (AddProductModal)

**Crear:** `src/hooks/useListFilters.js`

```js
export function useListFilters(initialFilters) {
  // initialFilters = { searchTerm: '', selectedCategory: '', ... }
  const [filters, setFilters] = useState(initialFilters)
  const setFilter = (key, value) => setFilters(prev => ({ ...prev, [key]: value }))
  const clearFilters = () => setFilters(initialFilters)
  const hasFilters = Object.values(filters).some(v => !!v)
  return { filters, setFilter, clearFilters, hasFilters }
}
```

---

## 3. Componente `BackButton` (5 ocurrencias)

**Problema:** Botón "Volver" con `ChevronLeft` idéntico en todas las páginas de detalle:
- `src/pages/products/ProductDetail.jsx:1206-1210`
- `src/pages/customers/CustomerDetail.jsx:466-469`
- `src/pages/customers/CustomerDetail.jsx:482-485`
- `src/pages/orders/OrderDetail.jsx:910-913`
- `src/pages/orders/OrderDetail.jsx:1350-1353`

**Crear:** `src/components/ui/BackButton/BackButton.jsx` + `src/styles/components/_back-button.scss`

```jsx
function BackButton({ to, label = 'Volver' }) {
  const navigate = useNavigate()
  return (
    <button className="back-button" onClick={() => navigate(to)}>
      <ChevronLeft size={20} />
      {label}
    </button>
  )
}
```

Los estilos se toman de los existentes (`product-detail__back`, `customer-detail__back`, `order-detail__back`) que son idénticos.

---

## 4. Componente `DataRow` (10+ ocurrencias)

**Problema:** Pares label + value con estilos casi idénticos repetidos en:
- `src/pages/payments/PaymentList.jsx:268-284` (modal summary, 4 rows)
- `src/pages/payments/PaymentList.jsx:410-450` (card amounts, 6 rows)
- `src/pages/orders/OrderDetail.jsx:495-515` (totals, 4 rows)

**Crear:** `src/components/ui/DataRow/DataRow.jsx` + `src/styles/components/_data-row.scss`

```jsx
function DataRow({ label, value, variant, className }) {
  // variant: 'default' | 'total' | 'highlight' | 'paid'
  return (
    <div className={`data-row ${variant ? `data-row--${variant}` : ''} ${className || ''}`}>
      <span className="data-row__label">{label}</span>
      <span className="data-row__value">{value}</span>
    </div>
  )
}
```

**Refactor en:** PaymentList.jsx, OrderDetail.jsx. Los estilos se unifican desde `_payments.scss` (`amount-label/value`, `summary-label/value`) y `_order-detail.scss` (`totals-label/value`).

---

## 5. Hook `useFormWithReset` (3 ocurrencias)

**Problema:** Patrón `prevEntity` + `setState` para sincronizar form con entidad:
- `src/pages/users/UserList.jsx:163-188` (EditRepresentModal)
- `src/pages/users/UserList.jsx:282-310` (EditAdminModal)
- `src/pages/customers/CustomerDetail.jsx:278-299` (EditAgentModal)

**Crear:** `src/hooks/useFormWithReset.js`

```js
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
```

---

## Resumen de archivos a crear

| Tipo | Archivo | Ocurrencias eliminadas |
|------|---------|----------------------|
| Hook | `src/hooks/useClickOutside.js` | 4 bloques useEffect |
| Hook | `src/hooks/useListFilters.js` | 7 bloques de estado de filtros |
| Hook | `src/hooks/useFormWithReset.js` | 3 bloques prevEntity |
| Componente | `src/components/ui/BackButton/BackButton.jsx` | 5 botones duplicados |
| Estilos | `src/styles/components/_back-button.scss` | Estilos unificados de 3 archivos |
| Componente | `src/components/ui/DataRow/DataRow.jsx` | 10+ pares label/value |
| Estilos | `src/styles/components/_data-row.scss` | Estilos unificados de 2 archivos |

## Archivos a modificar (refactor)

- `src/pages/products/ProductDetail.jsx` — useClickOutside, BackButton
- `src/pages/products/ProductList.jsx` — useListFilters
- `src/pages/customers/CustomerDetail.jsx` — BackButton, useFormWithReset
- `src/pages/customers/CustomerList.jsx` — useListFilters
- `src/pages/orders/OrderDetail.jsx` — BackButton, DataRow, useListFilters (AddProductModal)
- `src/pages/orders/OrderList.jsx` — useListFilters
- `src/pages/payments/PaymentList.jsx` — DataRow, useListFilters
- `src/pages/prices/PriceList.jsx` — useListFilters
- `src/pages/events/EventList.jsx` — useClickOutside, useListFilters
- `src/pages/users/UserList.jsx` — useFormWithReset
- `src/components/ui/Modal/Modal.jsx` — useClickOutside
- `src/styles/components/_index.scss` — importar nuevos archivos SCSS
