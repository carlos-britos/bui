# Tareas ordenadas por complejidad

Análisis de todas las tareas de `tareas.md` ordenadas de menor a mayor complejidad, con estimación de esfuerzo y detalles técnicos.

> Las tareas marcadas con ✅ ya están completadas.

---

## Tareas ya completadas

- ✅ Agregar precio actual del producto en detalle de producto
- ✅ Warning de precios modificados como admin en pedido (borde amarillo + solapa)
- ✅ Admin debe poder modificar todos los precios en un porcentaje

---

## Nivel 1 — Trivial (< 30 min cada una)

Cambios de texto, CSS o props que no requieren lógica nueva.

### ✅ 1. Cambiar nombre del botón "Descargar ejemplo" → "Descargar CSV"
- **Origen:** Audio 2
- **Archivo:** `src/pages/prices/PriceList.jsx`
- **Qué hacer:** Buscar el texto "Descargar ejemplo" y reemplazarlo por "Descargar CSV".
- **Esfuerzo:** ~5 min

### ✅ 2. No cerrar modal de editar lista de precios al hacer click afuera
- **Origen:** Audio 2
- **Archivo:** `src/pages/prices/PriceList.jsx`
- **Qué hacer:** En el `<Modal>` de edición de precios, agregar prop `closeOnOverlay={false}`.
- **Esfuerzo:** ~5 min

### ✅ 3. Tarjetas de eventos: mostrar 10 productos antes del badge "ver más"
- **Origen:** Audio 2
- **Archivo:** `src/pages/events/EventList.jsx`
- **Qué hacer:** Cambiar la constante de límite de productos visibles de `2` a `10`.
- **Esfuerzo:** ~5 min

### ✅ 4. Cambiar botón primario a fondo negro con letras blancas
- **Origen:** Audio 1
- **Archivo:** `src/styles/components/_button.scss`
- **Qué hacer:** Modificar el color de fondo del botón `variant="filled" color="primary"` a negro (`#000` o `$color-neutral-900`) y texto blanco.
- **Esfuerzo:** ~10 min

### ✅ 5. Revisar que la lista de pedidos ya no tenga el badge de IVA
- **Origen:** Audio 2
- **Archivo:** `src/pages/orders/OrderList.jsx`
- **Qué hacer:** Buscar cualquier badge o indicador de IVA en la tabla de pedidos y eliminarlo. Verificar que no aparezca en columnas ni en cards.
- **Esfuerzo:** ~10 min

### ✅ 6. Agrandar el modal de agregar productos
- **Origen:** Audio 2
- **Archivo:** `src/pages/orders/OrderDetail.jsx`
- **Qué hacer:** Cambiar el prop `size` del modal de agregar productos a `"lg"`. Si necesita ser aún más grande, ajustar CSS del modal con un tamaño custom.
- **Esfuerzo:** ~10 min

### ✅ 7. Agregar tipo de envío en la card de evento
- **Origen:** Etapa 2
- **Archivo:** `src/pages/events/EventList.jsx`
- **Qué hacer:** El dato `deliveryMethod` ya existe en la data del evento (viene de la orden). Agregar un label en la card que muestre este campo.
- **Esfuerzo:** ~15 min

### ✅ 8. Módulo usuarios: primera columna sea nombre (nombre y apellido)
- **Origen:** Etapa 2
- **Archivo:** `src/pages/users/UserList.jsx`
- **Qué hacer:** Reordenar el array `columns` para que la primera columna sea "Nombre" mostrando `firstName + lastName` concatenados.
- **Esfuerzo:** ~15 min

---

## Nivel 2 — Simple (30 min - 2 horas)

Requieren auditoría, ajustes en múltiples archivos o lógica menor.

### ✅ 9. Formato separadores de miles en todos los números
- **Origen:** Audio 2 + Etapa 2
- **Archivos:** Todos los archivos que muestren números (precios, stock, cantidades, totales)
- **Qué hacer:** Auditar todo el proyecto buscando números renderizados sin `formatNumber()` o `formatPrice()` de `src/utils/formatters.js`. Reemplazar concatenaciones manuales y `.toFixed()` por las funciones de formateo. Excluir fechas.
- **Esfuerzo:** ~1 hora

### ✅ 10. Home con accesos directos pequeños (sin ocupar todo el ancho)
- **Origen:** Audio 2
- **Archivos:** `src/pages/home/Home.jsx`, `src/styles/pages/_home.scss`
- **Qué hacer:** El componente `QuickAccessCard` ya existe. Ajustar el layout del grid para que las cards sean más compactas, posiblemente usando un grid de 3-4 columnas en vez de 2, con cards más pequeñas.
- **Esfuerzo:** ~45 min

### ✅ 11. Módulo clientes: todas las columnas ordenables
- **Origen:** Etapa 2
- **Archivo:** `src/pages/customers/CustomerList.jsx`
- **Qué hacer:** El hook `useTableSort` ya existe y se usa en otros módulos. Agregar `sortable: true` a todas las columnas del array `columns` y conectar el hook de sorting.
- **Esfuerzo:** ~30 min

### ✅ 12. Productos agregados en modal aparezcan en tabla en orden de agregado
- **Origen:** Audio 2
- **Archivo:** `src/pages/orders/OrderDetail.jsx`
- **Qué hacer:** Verificar que al agregar productos desde el modal, se haga `push` al final del array de `orderLines` (no `unshift` ni ordenamiento automático). Los nuevos productos deben aparecer al final de la tabla.
- **Esfuerzo:** ~30 min

### ✅ 13. Badges de estados con colores distintos y como componente reutilizable
- **Origen:** Audio 2
- **Archivos:** `src/components/ui/StatusBadge/StatusBadge.jsx`, `src/styles/components/_status-badge.scss`
- **Qué hacer:** El componente `StatusBadge` ya existe con variantes de color. Verificar que cada estado de pedido tenga un color único y distinguible. Asegurarse de que el mismo componente se pueda usar en la vista de eventos. Verificar: borrador (neutral), pre_reserva (warning), confirmado (info), en_proceso (primary), entregado (success), cancelado (error).
- **Esfuerzo:** ~45 min

### ✅ 14. Enter para pasar al siguiente precio en modal de editar lista de precios
- **Origen:** Audio 2
- **Archivo:** `src/pages/prices/PriceList.jsx`
- **Qué hacer:** Agregar un handler `onKeyDown` a los inputs de precio dentro del modal. Al presionar Enter, hacer `focus()` al siguiente input de precio. Implementar con refs o con `querySelectorAll` sobre los inputs del modal.
- **Esfuerzo:** ~1 hora

### ✅ 15. Vista productos para empleados sin precio
- **Origen:** Etapa 2
- **Archivos:** `src/pages/products/ProductList.jsx`, `src/pages/products/ProductDetail.jsx`
- **Qué hacer:** Usando `useAuth()`, ocultar la columna de precio cuando el rol sea "employee". Depende de que se implemente primero el rol de empleado (#29).
- **Dependencia:** Tarea #29 (rol empleado)
- **Esfuerzo:** ~30 min (una vez implementado el rol)

### ✅ 16. Alertas con componente alert/snackbar en todos los botones
- **Origen:** Audio 1
- **Archivos:** Todos los archivos de páginas que tengan acciones (crear, editar, eliminar, guardar)
- **Qué hacer:** Auditar todas las acciones que usen `alert()` nativo del browser o `console.log` y reemplazarlas por llamadas a `useToast()` (success, error, warning). El sistema de Toast ya existe y funciona.
- **Esfuerzo:** ~1.5 horas

---

## Nivel 3 — Medio (2-4 horas)

Requieren lógica nueva, nuevos componentes o cambios en múltiples vistas.

### ✅ 17. Campos incompletos marquen el error
- **Origen:** Audio 1
- **Archivos:** Formularios en `OrderDetail.jsx`, `CustomerDetail.jsx`, `CreateUser.jsx`, `ProductDetail.jsx`
- **Qué hacer:** Agregar estado de validación a los formularios. Cada campo requerido debe tener validación on-submit (y opcionalmente on-blur). Los componentes `Input` y `Select` ya soportan prop `error` para mostrar mensajes de error. Crear un patrón reutilizable de validación.
- **Esfuerzo:** ~3 horas

### ✅ 18. Bug: eliminar producto en edición de orden cierra la edición
- **Origen:** Etapa 2 (bug)
- **Archivo:** `src/pages/orders/OrderDetail.jsx`
- **Qué hacer:** Debuggear el flujo de eliminación de producto en modo edición. Probablemente el state se resetea o navega al guardar automáticamente. Asegurar que eliminar un producto solo actualice el array de `orderLines` sin disparar la lógica de guardado ni navegación.
- **Esfuerzo:** ~2 horas

### ✅ 19. Bug: agregar más stock del existente no deja guardar
- **Origen:** Etapa 2 (bug)
- **Archivo:** `src/pages/orders/OrderDetail.jsx`
- **Qué hacer:** Revisar la validación de stock al guardar. Si hay una validación que bloquea el guardado cuando se excede stock, debería ser un warning (no un blocker) o ajustar la lógica para permitir guardar con advertencia.
- **Esfuerzo:** ~2 horas

### ✅ 20. Corregir modal de características y categorías (para luego usar en tags)
- **Origen:** Audio 1
- **Archivo:** `src/components/ui/CategoriesModal/CategoriesModal.jsx`
- **Qué hacer:** Revisar y corregir el funcionamiento del modal: creación, edición y eliminación de items. Asegurarse de que sea genérico y reutilizable (se usará para características, categorías y tags). Verificar que los estados se manejen correctamente.
- **Esfuerzo:** ~2 horas

### ✅ 21. Columnas PAX y CBM en creación de pedidos con sumatoria
- **Origen:** Etapa 2
- **Archivo:** `src/pages/orders/OrderDetail.jsx`
- **Qué hacer:** Agregar columnas "PAX" y "CBM" a la tabla de productos del pedido. Estos son atributos del producto (ya existen `pax` en el mock data, agregar `cbm`). Debajo de la tabla agregar una fila de totales que sume ambas columnas.
- **Esfuerzo:** ~2 horas

### 22. Warning para stock excedido en pedido
- **Origen:** Etapa 2
- **Archivos:** `src/pages/orders/OrderDetail.jsx`
- **Qué hacer:** Al agregar productos a un pedido, comparar la cantidad solicitada con el stock disponible. Si excede, mostrar un warning similar al de precio modificado (borde amarillo en la card/fila + texto de advertencia). Usar componente `Alert` variant="warning".
- **Esfuerzo:** ~2 horas

### ✅ 23. Destacar precios modificados en un pedido
- **Origen:** Etapa 2
- **Archivo:** `src/pages/orders/OrderDetail.jsx`
- **Qué hacer:** Cuando un precio unitario sea diferente al precio original de la lista de precios, destacar visualmente esa celda (color de fondo diferente, icono, o badge). Mantener referencia al precio original para comparación.
- **Esfuerzo:** ~2 horas

### ✅ 24. Click en estado de evento → dropdown para cambiar estado
- **Origen:** Etapa 2
- **Archivo:** `src/pages/events/EventList.jsx`
- **Qué hacer:** Hacer que el `StatusBadge` en la card de evento sea clickeable. Al hacer click, mostrar un dropdown con todos los estados posibles. Al seleccionar uno, actualizar el estado del evento (mock). Los usuarios normales no pueden cambiar estado (deshabilitado o no visible para ellos).
- **Esfuerzo:** ~3 horas

### ✅ 25. Notas editables en cards de eventos que impacten en pedido
- **Origen:** Etapa 2
- **Archivo:** `src/pages/events/EventList.jsx`
- **Qué hacer:** Las notas del evento ya se muestran en la card. Hacer que sean editables inline (textarea o input al hacer click). Los cambios deben reflejarse en el mock data del pedido asociado. Lo mismo para comentarios de productos.
- **Esfuerzo:** ~3 horas

### ✅ 26. Tags en detalle de producto
- **Origen:** Etapa 2
- **Archivos:** `src/pages/products/ProductDetail.jsx`, `src/pages/products/ProductList.jsx`
- **Qué hacer:** Agregar una sección de tags en el detalle de producto (funciona como características). Usar el `CategoriesModal` corregido para gestionar tags. Los tags asignados deben mostrarse al lado del nombre del producto en el listado de productos.
- **Dependencia:** Tarea #20 (corregir CategoriesModal)
- **Esfuerzo:** ~3 horas

### ✅ 27. Labels de fecha/hora de entrega y devolución en eventos
- **Origen:** Etapa 2
- **Archivos:** `src/pages/events/EventList.jsx`
- **Qué hacer:** Agregar labels editables para fecha+hora de entrega y fecha+hora de devolución en las cards de evento. Usar el componente `Datepicker` existente o un input datetime-local. El admin puede editar, el usuario solo ve.
- **Esfuerzo:** ~2 horas

### ✅ 28. Lista de eventos reordenable como productos
- **Origen:** Audio 1
- **Archivo:** `src/pages/events/EventList.jsx`
- **Qué hacer:** Implementar drag-and-drop en las tarjetas de eventos usando `@dnd-kit` (mismo patrón que `ProductList.jsx`). Adaptar de lista vertical a grid de cards. Solo admin puede reordenar.
- **Esfuerzo:** ~3 horas

### 29. Warning en listado de productos cuando pedido tiene productos que superan stock
- **Origen:** Etapa 2
- **Archivo:** `src/pages/products/ProductList.jsx`
- **Qué hacer:** Comparar el stock de cada producto con la cantidad total pedida en órdenes activas. Si algún producto tiene más pedidos que stock, mostrar un indicador visual (icono de warning, badge, o color de fila). Requiere cruzar datos de productos con datos de órdenes.
- **Esfuerzo:** ~3 horas

---

## Nivel 4 — Complejo (4-8 horas)

Features nuevas que requieren múltiples componentes, cambios cross-cutting o lógica significativa.

### ✅ 30. Productos admin-only con distinción visual en todos lados
- **Origen:** Etapa 2
- **Archivos:** `ProductDetail.jsx`, `ProductList.jsx`, `PriceList.jsx`, `OrderDetail.jsx`, `EventList.jsx`
- **Qué hacer:**
  1. Agregar un toggle en el detalle de producto (admin) para marcar como "solo admin"
  2. En el listado de productos, filtrar para usuarios o mostrar con distinción para admin
  3. Agregar indicador visual (color distinto en nombre, badge, o icono de candado) en: listado de productos, listas de precios, detalle de pedido, vista de eventos
  4. Los usuarios normales no ven estos productos
- **Esfuerzo:** ~6 horas

### ✅ 31. Rol de empleado (solo productos y eventos)
- **Origen:** Etapa 2
- **Archivos:** `src/config/roles.js`, `src/context/AuthContext.jsx`, `src/components/layout/Header/Header.jsx`, `src/components/layout/Sidebar/Sidebar.jsx`, router
- **Qué hacer:**
  1. Agregar rol EMPLOYEE en `roles.js` con sidebar items limitados (productos, eventos)
  2. Crear mock user de empleado
  3. Modificar `toggleRole` en Header para ciclar entre 3 roles (admin → user → employee)
  4. Crear `<EmployeeOnly>` wrapper si es necesario
  5. Agregar rutas permitidas para empleado
  6. Empleado no ve precios en productos
- **Esfuerzo:** ~5 horas

### 32. Vista eventos: filtros completos
- **Origen:** Etapa 2
- **Archivo:** `src/pages/events/EventList.jsx`
- **Qué hacer:** Agregar `FilterToolbar` con filtros de: empresa (Select con empresas), estado de pedido (Select con estados), fecha de entrega (Datepicker), fecha de devolución (Datepicker), fecha de evento (Datepicker), tipo de envío (Select). Implementar la lógica de filtrado sobre el mock data.
- **Esfuerzo:** ~4 horas

### ✅ 33. Modal expandido al click en card de evento
- **Origen:** Etapa 2
- **Archivos:** `src/pages/events/EventList.jsx` (nuevo componente `EventDetailModal`)
- **Qué hacer:** Crear un modal grande (`size="lg"`) que muestre toda la información del evento expandida: datos del evento, productos con cantidades, notas, fechas, estado, equipo, vehículo. Pensado para que empleados modifiquen datos del evento con toda la info a la vista. Este modal es el contenedor de las features de CHK/I/V, equipos, vehículos.
- **Esfuerzo:** ~6 horas

### 34. Módulo pagos: separar producto, traslado e IVA
- **Origen:** Etapa 2
- **Archivo:** `src/pages/payments/PaymentList.jsx`
- **Qué hacer:** Reestructurar la vista de pagos para que muestre desglosado: subtotal de productos, costo de traslado (shipping), IVA, y total. Esto requiere recalcular los montos desde los datos de las órdenes y mostrarlos en columnas o secciones separadas.
- **Esfuerzo:** ~4 horas

### ✅ 35. Label equipo asignado con selector admin
- **Origen:** Etapa 2
- **Archivos:** `src/pages/events/EventList.jsx`, modal de evento expandido
- **Qué hacer:** Agregar un label en la card/modal de evento que muestre el equipo asignado. Al hacer click (solo admin), abrir un dropdown con equipos hardcodeados (ej: "Equipo A", "Equipo B", "Logística"). Guardar la selección en el mock data del evento.
- **Esfuerzo:** ~4 horas

### ✅ 36. Label vehículo asignado con dropdown multicheck
- **Origen:** Etapa 2
- **Archivos:** `src/pages/events/EventList.jsx`, modal de evento expandido
- **Qué hacer:** Similar al equipo pero con selección múltiple. Crear o adaptar un componente de multiselect dropdown. Vehículos hardcodeados (ej: "Camioneta Ford", "Utilitario Fiat", "Camión Mercedes"). Admin puede asignar múltiples vehículos a un evento.
- **Esfuerzo:** ~5 horas

---

## Nivel 5 — Muy complejo (8+ horas)

Features que requieren lógica de negocio significativa, múltiples componentes nuevos e interacciones complejas.

### ✅ 37. Columnas CHK / I / V con iconos tristate y lógica de estados
- **Origen:** Etapa 2
- **Archivos:** Modal de evento expandido (nuevo componente)
- **Qué hacer:**
  1. En el modal expandido de evento, agregar 3 columnas a la tabla de productos: "chk", "i", "v"
  2. Cada celda tiene un icono que cicla entre 3 estados al hacer click:
     - Estado 1: ✕ blanco sobre fondo rojo
     - Estado 2: ○ blanco sobre fondo amarillo
     - Estado 3: ✓ blanco sobre fondo verde
  3. **Lógica de negocio:** Si todos los productos tienen ✓ en "chk" → el pedido pasa automáticamente a estado "pedido listo"
  4. **Lógica de negocio:** Si la columna "v" no tiene ✓ en todos los productos → no permitir pasar a estado "finalizado"
  5. Crear componente `TristateIcon` reutilizable
  6. Manejar el estado de cada celda (producto × columna)
- **Dependencia:** Tarea #33 (modal expandido de evento)
- **Esfuerzo:** ~8 horas

### ✅ 38. Botón historial de cambios sobre evento
- **Origen:** Etapa 2
- **Archivos:** Modal de evento expandido o card de evento
- **Qué hacer:**
  1. Crear un sistema de tracking de cambios (mock): registrar cada acción realizada sobre un evento
  2. Almacenar: qué cambió, quién lo cambió (usuario), cuándo (timestamp)
  3. Crear un componente de timeline/lista para mostrar el historial
  4. Abrir en un modal o panel lateral al hacer click en el botón
  5. Registrar cambios de: estado, notas, equipo, vehículo, productos, columnas CHK/I/V
- **Esfuerzo:** ~10 horas

---

## Resumen de complejidad

| Nivel | Cantidad | Tiempo estimado total |
|-------|----------|----------------------|
| Trivial (< 30 min) | 8 tareas | ~1.5 horas |
| Simple (30 min - 2h) | 8 tareas | ~7 horas |
| Medio (2-4h) | 13 tareas | ~32 horas |
| Complejo (4-8h) | 7 tareas | ~34 horas |
| Muy complejo (8+h) | 2 tareas | ~18 horas |
| **TOTAL** | **38 tareas** | **~92 horas** |

> **Nota:** Las estimaciones son aproximadas y asumen conocimiento del codebase. No incluyen testing exhaustivo ni ajustes post-revisión del cliente.

---

## Dependencias clave

```
#20 Corregir CategoriesModal ──→ #26 Tags en productos
#29 Rol empleado ──────────────→ #15 Productos sin precio para empleado
#33 Modal expandido de evento ─→ #37 Columnas CHK/I/V
#33 Modal expandido de evento ─→ #35 Equipo asignado
#33 Modal expandido de evento ─→ #36 Vehículo asignado
#33 Modal expandido de evento ─→ #38 Historial de cambios
```

## Orden sugerido de implementación

1. **Primero:** Todas las tareas triviales (#1-#8) — Victoria rápida
2. **Segundo:** Bug fixes (#18, #19) — Estabilidad
3. **Tercero:** Tareas simples (#9-#16) — Mejoras incrementales
4. **Cuarto:** Corregir CategoriesModal (#20) → Tags (#26) — Desbloquea dependencia
5. **Quinto:** Mejoras en pedidos (#21-#23) — Funcionalidad core
6. **Sexto:** Rol empleado (#31) → Vista sin precios (#15) — Nueva capacidad
7. **Séptimo:** Mejoras en eventos (#24, #25, #27, #28, #32) — Preparación
8. **Octavo:** Modal expandido de evento (#33) → Equipo (#35) → Vehículo (#36)
9. **Noveno:** CHK/I/V (#37) → Historial (#38) — Features avanzadas
10. **Último:** Productos admin-only (#30), pagos (#34) — Cross-cutting
