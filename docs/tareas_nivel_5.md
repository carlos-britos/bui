# Plan de implementación — Tareas Nivel 5

Detalle técnico paso a paso para las 2 tareas más complejas del proyecto.

**Dependencia resuelta:** Tarea #33 (modal expandido de evento) ya está implementada.

---

## Orden de implementación

| Orden | Tarea | Estimación | Dependencia |
|-------|-------|------------|-------------|
| 1 | #37 Columnas CHK/I/V con tristate | ~8h | #33 (completada) |
| 2 | #38 Historial de cambios | ~10h | #33 + #37 |

**#37 debe ir primero** porque #38 necesita registrar cambios de CHK/I/V que #37 crea.

---

## Tarea #37 — Columnas CHK / I / V con iconos tristate

### Objetivo

Agregar 3 columnas (CHK, I, V) a la tabla de productos del modal de evento. Cada celda tiene un icono que cicla entre 3 estados al hacer click. Incluye lógica de negocio automática vinculada a estados del pedido.

### Paso 1: Crear componente TristateIcon

**Archivo nuevo:** `src/components/ui/TristateIcon/TristateIcon.jsx`

```jsx
// Props: value (0|1|2), onChange(newValue), disabled
// Estados visuales:
//   0 → ✕ blanco sobre fondo rojo    (error, 500)
//   1 → ○ blanco sobre fondo amarillo (warning, 400)
//   2 → ✓ blanco sobre fondo verde   (success, 500)
// Click cicla: 0 → 1 → 2 → 0
// Iconos lucide-react: X (size 14), Circle (size 14), Check (size 14)
```

**Diseño visual:** Círculo de 28×28px con icono blanco centrado. Transición suave al cambiar estado. Hover con `scale(1.1)`. Disabled con `opacity: 0.5` y sin cursor pointer.

### Paso 2: Estilos del TristateIcon

**Archivo nuevo:** `src/styles/components/_tristate-icon.scss`

```scss
.tristate-icon {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  border: none;
  color: white;
  transition: transform 0.15s ease, background-color 0.2s ease;

  &--0 { background-color: color(error, 500); }
  &--1 { background-color: color(warning, 400); }
  &--2 { background-color: color(success, 500); }

  &--disabled { opacity: 0.5; cursor: default; pointer-events: none; }

  &:not(.tristate-icon--disabled):hover { transform: scale(1.15); }
  &:not(.tristate-icon--disabled):active { transform: scale(0.95); }
}
```

**Registrar** en `src/styles/components/_index.scss` con `@forward 'tristate-icon'`.

### Paso 3: Agregar estado CHK/I/V a los datos mock

**Archivo:** `src/pages/events/EventList.jsx`

Extender cada `orderLine` dentro de los eventos mock con campos `chk`, `i`, `v`:

```javascript
orderLines: [
  { quantity: 7, productName: 'Silla Royal', productCharacteristicName: '...', chk: 0, i: 0, v: 0 },
  { quantity: 50, productName: 'Cielo de estrellas', productCharacteristicName: null, chk: 2, i: 2, v: 1 },
]
```

Valores: `0` (rojo/no), `1` (amarillo/parcial), `2` (verde/ok).

Pre-cargar algunos eventos con valores variados para demo.

### Paso 4: Handler de cambio de tristate

**Archivo:** `src/pages/events/EventList.jsx`

```javascript
const handleCheckStateChange = (eventId, lineIndex, column, newValue) => {
  setEvents(prev => prev.map(e => {
    if (e.id !== eventId) return e
    const newOrderLines = e.order.orderLines.map((line, idx) =>
      idx === lineIndex ? { ...line, [column]: newValue } : line
    )
    const updatedEvent = { ...e, order: { ...e.order, orderLines: newOrderLines } }

    // Business logic: auto-status si todos CHK = 2
    const allChkDone = newOrderLines.every(line => line.chk === 2)
    if (allChkDone && e.order.status !== 'pedido_listo' && e.order.status !== 'entregado' && e.order.status !== 'finalizado') {
      updatedEvent.order = { ...updatedEvent.order, status: 'pedido_listo' }
      toast.success('Todos los productos chequeados — estado cambiado a "Pedido listo"')
    }

    return updatedEvent
  }))
}
```

### Paso 5: Agregar columnas CHK/I/V a la tabla del modal

**Archivo:** `src/pages/events/EventList.jsx`

Modificar `PRODUCT_COLUMNS` para que sea dinámico o crear las columnas dentro del `EventDetailModal`:

```javascript
const checkColumns = [
  {
    key: 'chk',
    header: 'CHK',
    width: '60px',
    align: 'center',
    render: (value, row, rowIndex) => (
      <TristateIcon
        value={value}
        onChange={(v) => onCheckChange(event.id, rowIndex, 'chk', v)}
        disabled={!isAdmin}
      />
    ),
  },
  {
    key: 'i',
    header: 'I',
    width: '60px',
    align: 'center',
    render: (value, row, rowIndex) => (
      <TristateIcon
        value={value}
        onChange={(v) => onCheckChange(event.id, rowIndex, 'i', v)}
        disabled={!isAdmin}
      />
    ),
  },
  {
    key: 'v',
    header: 'V',
    width: '60px',
    align: 'center',
    render: (value, row, rowIndex) => (
      <TristateIcon
        value={value}
        onChange={(v) => onCheckChange(event.id, rowIndex, 'v', v)}
        disabled={!isAdmin}
      />
    ),
  },
]
```

**Nota:** El componente `Table` pasa `(value, row)` al render. Si no pasa el `rowIndex`, se puede buscar el index a partir del `row` en el array de `orderLines`, o renderizar la tabla manualmente sin el componente `Table`.

### Paso 6: Agregar nuevos estados de pedido

**Archivos a modificar:**

1. **`EventList.jsx`** — Agregar a `EVENT_STATUSES`:
   ```javascript
   pedido_listo: 'Pedido listo',
   finalizado: 'Finalizado',
   ```

2. **`EventList.jsx`** — Agregar variantes de badge:
   ```javascript
   pedido_listo: 'pedido-listo',
   finalizado: 'finalizado',
   ```

3. **`StatusBadge.jsx`** — Agregar mappings:
   ```javascript
   'pedido-listo': 'status-badge--success',  // o crear variante custom
   'finalizado': 'status-badge--neutral',     // gris para "terminado"
   ```

4. **`_events.scss`** — Agregar borde izquierdo de card:
   ```scss
   &--pedido-listo { border-left-color: color(success, 500); }
   &--finalizado { border-left-color: color(neutral, 500); }
   ```

### Paso 7: Validación para estado "Finalizado"

En el `StatusDropdown` o en el `handleStatusChange`, agregar validación:

```javascript
const handleStatusChange = (eventId, newStatus) => {
  if (newStatus === 'finalizado') {
    const event = events.find(e => e.id === eventId)
    const allVDone = event.order.orderLines.every(line => line.v === 2)
    if (!allVDone) {
      toast.warning('No se puede finalizar: todos los productos deben tener V (✓) completado')
      return
    }
  }
  // ... actualizar estado normalmente
}
```

---

## Tarea #38 — Botón historial de cambios sobre evento

### Objetivo

Crear un sistema de tracking de cambios (mock) que registre cada acción sobre un evento, con un componente visual de timeline para mostrar el historial.

### Paso 1: Definir estructura de datos del historial

**Archivo:** `src/pages/events/EventList.jsx`

```javascript
// Estructura de una entrada de historial
{
  id: 1,
  timestamp: '2026-02-10T14:30:00',
  user: { name: 'Carlos', role: 'ADMIN' },
  type: 'status_change',  // tipos: status_change, notes_edit, team_change, vehicle_change, check_change, time_change, created
  field: 'order.status',
  oldValue: 'pre_reserva',
  newValue: 'evento_confirmado',
  description: 'Estado cambió de "Pre-reserva" a "Evento confirmado"'
}
```

**Tipos de cambio y sus descripciones:**

| type | description pattern |
|------|-------------------|
| `created` | "Evento creado" |
| `status_change` | "Estado cambió de \"{old}\" a \"{new}\"" |
| `notes_edit` | "Notas actualizadas" |
| `team_change` | "Equipo asignado: {new}" (o "Equipo removido") |
| `vehicle_change` | "Vehículos actualizados: {lista}" |
| `time_change` | "Hora de {entrega/retiro} actualizada: {new}" |
| `check_change` | "CHK/I/V actualizado: {producto} — {columna} → {estado}" |

### Paso 2: Agregar historial mock a los eventos

Cada evento en `INITIAL_EVENTS` recibe un campo `history`:

```javascript
{
  id: 1,
  name: 'Roma',
  // ... datos existentes ...
  history: [
    { id: 1, timestamp: '2026-01-20T09:00:00', user: { name: 'Carlos', role: 'ADMIN' }, type: 'created', description: 'Evento creado' },
    { id: 2, timestamp: '2026-01-22T14:30:00', user: { name: 'Ana', role: 'USER' }, type: 'status_change', field: 'order.status', oldValue: 'pre_reserva', newValue: 'evento_confirmado', description: 'Estado cambió de "Pre-reserva" a "Evento confirmado"' },
    { id: 3, timestamp: '2026-01-25T10:15:00', user: { name: 'Carlos', role: 'ADMIN' }, type: 'team_change', field: 'team', oldValue: '', newValue: 'equipo-a', description: 'Equipo asignado: Equipo A' },
  ],
}
```

Pre-cargar con 3-5 entradas por evento para demo realista.

### Paso 3: Crear helper para agregar entradas al historial

```javascript
function createHistoryEntry(user, type, description, extras = {}) {
  return {
    id: Date.now(),
    timestamp: new Date().toISOString(),
    user: { name: user.name, role: user.role || 'ADMIN' },
    type,
    description,
    ...extras,
  }
}
```

### Paso 4: Modificar todos los handlers para registrar historial

Cada handler de cambio debe agregar una entrada al historial del evento. Ejemplo para `handleStatusChange`:

```javascript
const handleStatusChange = (eventId, newStatus) => {
  setEvents(prev => prev.map(e => {
    if (e.id !== eventId) return e
    const oldStatus = e.order.status

    // Validación de finalizado (de paso 7 tarea #37)
    if (newStatus === 'finalizado') {
      const allVDone = e.order.orderLines.every(line => line.v === 2)
      if (!allVDone) {
        toast.warning('No se puede finalizar: V incompleto')
        return e
      }
    }

    const entry = createHistoryEntry(
      user,  // del useAuth()
      'status_change',
      `Estado cambió de "${EVENT_STATUSES[oldStatus]}" a "${EVENT_STATUSES[newStatus]}"`,
      { field: 'order.status', oldValue: oldStatus, newValue: newStatus }
    )

    return {
      ...e,
      order: { ...e.order, status: newStatus },
      history: [...(e.history || []), entry],
    }
  }))
}
```

**Repetir patrón para:** handleNotesChange, handleTeamChange, handleVehiclesChange, handleTimeChange, handleCheckStateChange.

### Paso 5: Crear componente HistoryTimeline

**Componente interno** en `EventList.jsx` (no necesita ser archivo separado):

```jsx
function HistoryTimeline({ history }) {
  // Agrupar por fecha (Hoy, Ayer, o fecha formateada)
  const grouped = groupByDate(history.slice().reverse())

  return (
    <div className="page-events__history-timeline">
      {grouped.map(({ label, entries }) => (
        <div key={label} className="page-events__history-group">
          <span className="page-events__history-group-label">{label}</span>
          <div className="page-events__history-entries">
            {entries.map(entry => (
              <div key={entry.id} className="page-events__history-entry">
                <span className={`page-events__history-dot page-events__history-dot--${entry.type}`} />
                <div className="page-events__history-entry-content">
                  <div className="page-events__history-entry-header">
                    <span className="page-events__history-time">
                      {formatTime(entry.timestamp)}
                    </span>
                    <span className="page-events__history-user">
                      {entry.user.name}
                    </span>
                  </div>
                  <p className="page-events__history-description">
                    {entry.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
```

**Helper groupByDate:**
```javascript
function groupByDate(entries) {
  const today = new Date().toDateString()
  const yesterday = new Date(Date.now() - 86400000).toDateString()
  const groups = {}

  entries.forEach(entry => {
    const date = new Date(entry.timestamp).toDateString()
    const label = date === today ? 'Hoy' : date === yesterday ? 'Ayer' : formatDate(entry.timestamp)
    if (!groups[label]) groups[label] = []
    groups[label].push(entry)
  })

  return Object.entries(groups).map(([label, entries]) => ({ label, entries }))
}
```

### Paso 6: Crear HistoryModal

```jsx
function EventHistoryModal({ isOpen, onClose, event }) {
  if (!event) return null
  const history = event.history || []

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="md">
      <Modal.Header>
        <Modal.Title>Historial de cambios</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {history.length === 0 ? (
          <p className="page-events__history-empty">Sin cambios registrados</p>
        ) : (
          <HistoryTimeline history={history} />
        )}
      </Modal.Body>
      <Modal.Footer align="right">
        <Button variant="text" color="secondary" size="md" onClick={onClose}>
          Cerrar
        </Button>
      </Modal.Footer>
    </Modal>
  )
}
```

### Paso 7: Agregar botón "Historial" en EventDetailModal

En el footer del `EventDetailModal`, agregar botón a la izquierda:

```jsx
<Modal.Footer align="between">
  <div style={{ display: 'flex', gap: '8px' }}>
    <Button variant="text" color="secondary" size="md" onClick={onClose}>
      Cerrar
    </Button>
    <Button variant="outlined" color="secondary" size="md" icon={History} onClick={() => onOpenHistory(event)}>
      Historial
    </Button>
  </div>
  <Button variant="filled" color="primary" size="md" onClick={handleSave}>
    Guardar cambios
  </Button>
</Modal.Footer>
```

En `EventList`, agregar estado para el modal de historial:
```javascript
const [historyEvent, setHistoryEvent] = useState(null)
```

### Paso 8: Estilos del timeline

**Archivo:** `src/styles/pages/_events.scss`

```scss
// ---- History Timeline ----
&__history-timeline {
  display: flex;
  flex-direction: column;
  gap: space(4);
}

&__history-group {
  display: flex;
  flex-direction: column;
  gap: space(2);
}

&__history-group-label {
  @include text(caption, semibold);
  color: color(text, secondary);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

&__history-entries {
  display: flex;
  flex-direction: column;
  gap: 0;
  padding-left: space(3);
  border-left: 2px solid color(neutral, 200);
}

&__history-entry {
  display: flex;
  gap: space(3);
  padding: space(2) 0;
  position: relative;
}

&__history-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
  margin-top: 5px;
  margin-left: calc(-1 * space(3) - 6px);  // alinear con borde izquierdo
  border: 2px solid white;

  &--status_change { background-color: color(info, 500); }
  &--notes_edit { background-color: color(primary, 400); }
  &--team_change { background-color: color(success, 500); }
  &--vehicle_change { background-color: color(info, 400); }
  &--check_change { background-color: color(warning, 500); }
  &--time_change { background-color: color(neutral, 500); }
  &--created { background-color: color(neutral, 400); }
}

&__history-entry-content {
  display: flex;
  flex-direction: column;
  gap: space(1);
  flex: 1;
}

&__history-entry-header {
  display: flex;
  align-items: center;
  gap: space(2);
}

&__history-time {
  @include text(caption, medium);
  font-family: $fontfamily-highlight;
  color: color(text, tertiary);
}

&__history-user {
  @include text(caption, semibold);
  color: color(text, secondary);
}

&__history-description {
  @include text(body2, regular);
  color: color(text, primary);
  margin: 0;
}

&__history-empty {
  @include text(body2, regular);
  color: color(text, disabled);
  text-align: center;
  padding: space(8) 0;
  font-style: italic;
}
```

---

## Resumen de archivos

### Archivos nuevos

| Archivo | Propósito |
|---------|-----------|
| `src/components/ui/TristateIcon/TristateIcon.jsx` | Componente icono tristate reutilizable |
| `src/styles/components/_tristate-icon.scss` | Estilos del tristate |

### Archivos a modificar

| Archivo | Cambios |
|---------|---------|
| `src/pages/events/EventList.jsx` | CHK/I/V en orderLines, handlers, HistoryTimeline, HistoryModal, nuevos estados, lógica de negocio |
| `src/styles/pages/_events.scss` | Estilos de timeline, dot colors, history entries |
| `src/styles/components/_index.scss` | `@forward 'tristate-icon'` |
| `src/components/ui/StatusBadge/StatusBadge.jsx` | Agregar variantes `pedido-listo` y `finalizado` |

### Componentes internos nuevos (dentro de EventList.jsx)

| Componente | Propósito |
|------------|-----------|
| `HistoryTimeline` | Renderiza lista de cambios agrupada por fecha |
| `EventHistoryModal` | Modal que contiene el timeline |
| `groupByDate()` | Helper para agrupar entradas por fecha |
| `createHistoryEntry()` | Helper para crear entradas de historial |

### Componentes existentes reutilizados

| Componente | Uso |
|------------|-----|
| `TristateIcon` | En columnas CHK/I/V de la tabla de productos |
| `Modal` | Para el modal de historial |
| `Button` | Botón "Historial" con icono `History` |
| `Table` | Tabla de productos con nuevas columnas |
| `StatusBadge` | Nuevas variantes de estado |
| `useToast` | Notificaciones de auto-status y validación |
| `useAuth` | Obtener usuario actual para registrar en historial |

---

## Verificación

1. **Build:** `npm run build` sin errores
2. **CHK/I/V funcional:**
   - Abrir modal de evento → tabla muestra columnas CHK, I, V
   - Click en icono cicla rojo → amarillo → verde → rojo
   - Solo admin puede clickear (disabled para user/employee)
3. **Lógica de negocio:**
   - Marcar todos los CHK como ✓ → toast + estado auto-cambia a "Pedido listo"
   - Intentar cambiar a "Finalizado" sin todos V en ✓ → toast warning, no cambia
   - Cambiar a "Finalizado" con todos V en ✓ → funciona
4. **Historial:**
   - Botón "Historial" visible en footer del modal de evento
   - Click abre modal con timeline de cambios
   - Cada acción (status, notes, team, vehicle, time, CHK/I/V) genera entrada
   - Entradas agrupadas por fecha (Hoy, Ayer, fecha)
   - Datos mock pre-cargados visibles para demo
5. **Roles:** Probar con admin, user y employee
