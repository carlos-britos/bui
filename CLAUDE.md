# CLAUDE.md

Este archivo proporciona guía a Claude Code (claude.ai/code) para trabajar con el código en este repositorio.

## Contexto del Proyecto

Este es un proyecto de **mockup/prototipo** para presentación al cliente. Todo el funcionamiento es simulado desde el frontend - **no hay conexión a backend**. Los datos son mockeados y los flujos están diseñados para demostrar la experiencia de usuario final.

## Rol del Agente

### Como Desarrollador Frontend
- Escribir código limpio, legible y reutilizable
- Crear componentes modulares que puedan ser fácilmente adaptados cuando se integre el backend real
- Mantener consistencia en patrones y estructura del código

### Como Profesional UX/UI
- Ser **proactivo** sugiriendo mejoras en estilos, animaciones o interacciones
- Identificar y proponer mejoras en flujos de usuario que puedan optimizarse
- Señalar inconsistencias visuales o de experiencia cuando las detecte
- Sugerir mejores prácticas de accesibilidad y usabilidad

## Comandos de Desarrollo

```bash
npm run dev       # Servidor de desarrollo (http://localhost:5173)
npm run build     # Build de producción en dist/
npm run lint      # Ejecutar ESLint
npm run preview   # Previsualizar build de producción
```

## Arquitectura

Aplicación React 19 con Vite 7 como herramienta de build.

### Configuración Clave

- **React Compiler**: Habilitado via Babel plugin (`babel-plugin-react-compiler`) para optimización automática de renders
- **ESLint**: Formato flat config (eslint.config.js) con plugins de React Hooks y React Refresh
- **Estilos**: Archivos CSS planos, soporte para modo oscuro/claro via media queries

### Estructura de Código

- `src/main.jsx` - Punto de entrada, monta el root de React
- `src/App.jsx` - Componente principal de la aplicación
- `src/index.css` - Estilos base globales
- `src/App.css` - Estilos específicos de componentes
- `public/` - Assets estáticos servidos directamente

### Sistema de Roles (Admin / Usuario)

El mockup soporta dos roles que se alternan clickeando el usuario en el Header. El rol persiste en `localStorage`.

**Archivos clave:**
- `src/config/roles.js` — Define roles, datos de usuario mockeados, items del sidebar y rutas protegidas por rol
- `src/context/AuthContext.jsx` + `src/context/authContextDef.js` — Provider con estado del rol
- `src/hooks/useAuth.js` — Hook: `const { isAdmin, user, role, toggleRole, roleConfig } = useAuth()`
- `src/components/auth/AdminOnly.jsx` — Wrapper: renderiza children solo si es admin
- `src/components/auth/UserOnly.jsx` — Wrapper: renderiza children solo si es usuario
- `src/components/auth/AdminRoute.jsx` — Guard de rutas, redirige a `/` si no es admin

**Cómo implementar diferencias por rol en una página:**
- Usar `<AdminOnly>` para elementos exclusivos de admin (botones de crear, editar, eliminar)
- Usar `<UserOnly>` para elementos exclusivos del usuario (mensajes, vistas simplificadas)
- Ambos soportan `fallback` para mostrar una versión alternativa al otro rol
- Usar `const { isAdmin } = useAuth()` para lógica condicional más compleja
- Si una página entera es admin-only, proteger la ruta con `<AdminRoute>` en `src/router/index.jsx`
- Si un nuevo item del sidebar debe ocultarse para el usuario, quitarlo de `sidebarItems` del rol USER en `roles.js`

### Referencia de API GraphQL — Fuente de verdad para datos

El archivo **`docs/graphiql/graphql_api.md`** es la **fuente de verdad única** del proyecto. Contiene todas las queries y mutations reales del backend de producción (36 queries, 53 mutations). Aunque este mockup no se conecta al backend, **toda la estructura de datos del frontend debe coincidir exactamente** con lo documentado ahí para facilitar la futura integración.

**OBLIGATORIO — Leer ANTES de trabajar con cualquier entidad:**

Antes de crear o modificar cualquier página, componente o estructura de datos mock, **siempre leer la sección correspondiente** en `docs/graphiql/graphql_api.md`. Este archivo define:

- **Estructura exacta de cada entidad**: Qué campos tiene, tipos de datos, relaciones entre entidades
- **Campos de retorno de cada query**: Qué datos devuelve el backend → qué datos debe mostrar el frontend
- **Variables de cada mutation**: Qué campos necesita un formulario de creación/edición
- **Filtros disponibles**: Qué ordenamientos y filtros soporta cada listado (orderBy, enabled, category, etc.)
- **Union types y manejo de errores**: Todas las mutations devuelven `TipoEsperado | BaseError`
- **Relaciones entre módulos**: Cómo se conectan productos ↔ stock ↔ categorías ↔ órdenes ↔ pagos ↔ eventos ↔ clientes ↔ agentes

**Módulos documentados:**

| Módulo | Queries | Mutations | Entidad principal |
|--------|---------|-----------|-------------------|
| Productos | 10 | 14 | `ZishaProduct`, `ProductBundle`, `ProductCharacteristic` |
| Stock | 2 | 3 | `Stock`, `StockCondition` |
| Categorías Producto | 1 | 3 | `ProductCategory` |
| Clientes (Companies) | 6 | 3 | `Company` |
| Categorías Cliente | 0 | 3 | `CompanyCategory` |
| Agentes (Contacts) | 3 | 4 | `Client` (contacto de empresa) |
| Categorías Agente | 0 | 3 | `ClientCategory` |
| Órdenes | 2 | 6 | `Order`, `OrderLine`, `Shipment` |
| Pagos | 1 | 3 | `Payment`, `PaymentLog` |
| Listas de Precio | 4 | 4 | `PriceList`, `PriceListItem` |
| Eventos | 1 | 0 | `Event` (se crean vía órdenes) |
| Usuarios/Auth | 6 | 10 | `User`, `AdminUser`, `Session` |

**Flujo obligatorio al crear o modificar una página:**

1. **Leer** `docs/graphiql/graphql_api.md` → sección de la entidad relevante
2. **Identificar** las queries de lista y detalle → definen qué columnas/campos mostrar
3. **Identificar** las mutations CRUD → definen los campos de formularios
4. **Estructurar los datos mock** con la misma forma que los campos de retorno de la query
5. **Nombrar los campos del mock igual** que en la query (ej: `tradeName`, no `commercialName`)
6. **Respetar las relaciones anidadas** (ej: `company { tradeName }`, `productCategory { id, name }`)
7. **Incluir en formularios** los mismos campos que las variables de la mutation correspondiente
8. **Simular los filtros** documentados (orderBy, filtro por categoría, enabled/deleted)

**Ejemplo — Mockear datos de producto para listado:**
La query `GET_PRODUCT_LIST` retorna: `id, name, order, productCategory { name }, productCharacteristics { id, name, description }, picture, smallPicture, thumbPicture, stock { value, stockConditions { name, value } }`. El mock data debe tener **exactamente** esa estructura.

**Ejemplo — Formulario de crear producto:**
La mutation `CREATE_PRODUCT` acepta: `$sku, $code, $name, $cmb, $height, $width, $length, $weight, $category, $picture, $radio, $galleryPictures, $galleryNewPictureDescriptions, $productInfo`. El formulario debe tener campos para cada una de esas variables.

### Desarrollo de UI — Investigación previa obligatoria

**ANTES de implementar cualquier componente UI**, usar un task agent para explorar cómo se usan actualmente los componentes del design system en el codebase (Button, Card, FilterToolbar, Table, modales, etc.). Resumir los patrones encontrados con ejemplos de archivos concretos, y luego implementar siguiendo **exactamente** esos patrones establecidos.

- **SIEMPRE** usar los componentes del design system del proyecto — **NUNCA** usar elementos HTML crudos cuando existe un componente reutilizable
- **NUNCA** introducir patrones nuevos sin antes verificar cómo se resuelve actualmente en el codebase
- Hacer `grep` de los componentes existentes para entender props, estructura y convenciones antes de escribir código

### Convenciones Tipográficas

- `$fontfamily-base` (**Montserrat**): Fuente principal para texto general, títulos, párrafos y UI
- `$fontfamily-highlight` (**Roboto**): Fuente para números, precios y datos numéricos destacados
