# Estimacion de horas - Etapa 2

> Estimacion basada en el estado actual del codebase (~11k LOC, 28 componentes, 14 paginas).
> Las horas contemplan: lectura de codigo existente, implementacion, prueba visual y ajustes.

| # | Tarea | Horas Min | Horas Max | Notas |
|---|-------|:---------:|:---------:|-------|
| 1 | **Bug:** Al eliminar producto en edicion de orden, graba y vuelve sin dejar seguir editando | 2 | 3 | Depurar flujo de estado en OrderDetail (1860 LOC) |
| 2 | **Bug:** No deja guardar cambios cuando se agrega mas stock del existente | 1 | 2 | Validacion de stock en OrderDetail |
| 3 | Tags en detalle de producto + mostrarlos en listado de productos | 4 | 5 | Reutilizar patron de caracteristicas, tocar ProductDetail + ProductList |
| 4 | Productos solo visibles para admin (toggle + distincion visual en todas las vistas) | 5 | 6 | Impacta: ProductList, PriceList, OrderDetail, EventList |
| 5 | Columna nombre (nombre + apellido) como primera en modulo de usuarios | 0.5 | 0.5 | Cambio menor en UserList |
| 6 | Ordenamiento alfabetico en todas las columnas de clientes | 1 | 2 | Ya existe hook useTableSort, aplicar a todas las columnas |
| 7 | Columnas "pax" y "cbm" en tabla de creacion de pedidos + sumatorias | 2 | 3 | Agregar columnas y fila de totales en OrderDetail |
| 8 | Warning al agregar mas productos de los que hay en stock (estilo warning de precio) | 2 | 3 | Componente de warning similar al existente de precio modificado |
| 9 | Destacar precios modificados dentro de un pedido | 1 | 2 | Reutilizar patron de borde amarillo existente |
| 10 | Warning en listado de productos cuando superan el stock | 1 | 2 | Indicador visual en ProductList |
| 11 | Crear rol de empleado (solo ve productos y eventos, sin precios) | 4 | 5 | Modificar roles.js, AuthContext, Header, Sidebar |
| 12 | Filtros en vista de eventos (empresa, estado, fechas, tipo envio) | 4 | 5 | Usar FilterToolbar existente, agregar multiples filtros |
| 13 | Mostrar al menos 10 productos en cards de eventos antes del "ver mas" | 0.5 | 0.5 | Cambiar limite en EventList |
| 14 | Dropdown de cambio de estado al clickear estado del evento (admin only) | 2 | 3 | Nuevo dropdown con permisos por rol |
| 15 | Notas editables en cards de eventos + comentarios de productos | 3 | 4 | Edicion inline, sincronizacion con datos del pedido |
| 16 | Modal expandido de evento (vista completa para empleados) | 5 | 6 | Componente nuevo significativo con toda la info del evento |
| 17 | Asignacion de equipo a evento (label + dropdown, admin only) | 2 | 3 | Datos hardcodeados de equipos |
| 18 | Asignacion de vehiculo a evento (label + dropdown multicheck) | 2 | 3 | Similar a equipos pero con seleccion multiple |
| 19 | Columnas chk/i/v con iconos de 3 estados + logica de cambio automatico de estado | 4 | 5 | Componente toggle tri-estado, logica de auto-transicion de estado del pedido |
| 20 | Boton de historial de cambios del evento | 3 | 4 | Modal/panel con datos mockeados de historial |
| 21 | Agregar tipo de envio en card de evento | 0.5 | 0.5 | Label simple en EventList cards |
| 22 | Labels editables de fecha/hora de entrega y devolucion | 2 | 3 | Datepicker inline o similar |
| 23 | Vista de productos sin precio para empleados | 1 | 2 | Condicional por rol en ProductList y ProductDetail |
| 24 | Modulo de pagos desglosado (productos, traslado, IVA) | 3 | 4 | Reestructurar PaymentList con desglose |
| 25 | Revisar separador de miles en todo el proyecto | 1 | 2 | Auditar y corregir uso de formatters.js |
| | | | | |
| | **TOTAL** | **56** | **78** | |

## Resumen

| Metrica | Valor |
|---------|-------|
| **Rango estimado** | **56 - 78 horas** |
| **Estimacion media** | **~67 horas** |
| **Items totales** | 25 |
| **Bugs** | 2 |
| **Funcionalidades nuevas** | 18 |
| **Ajustes menores** | 5 |

## Desglose por modulo

| Modulo | Horas Min | Horas Max |
|--------|:---------:|:---------:|
| Pedidos (bugs + features) | 8 | 13 |
| Productos (tags, admin-only, stock) | 11 | 15 |
| Eventos (la mayor parte del trabajo) | 28 | 38 |
| Roles / Empleados | 5 | 7 |
| Clientes / Usuarios | 1.5 | 2.5 |
| Pagos | 3 | 4 |
| General (separadores, etc) | 1 | 2 |

## Observaciones

- El **modulo de eventos** concentra la mayor carga de trabajo (~40% del total) ya que requiere modal expandido, sistema de chk/i/v, filtros, asignaciones y historial.
- Se excluyen las tareas marcadas como "lo veremos despues" (remitos, cambio de estados de producto desde eventos).
- Las estimaciones asumen que se mantienen los patrones y componentes existentes del design system.
- Si se priorizan los items criticos (bugs + rol empleado + modal de eventos) se podria hacer una primera entrega en ~20-25 horas.
