# Estrategia de Migración: Mockup → Proyecto Real

## Contexto

El mockup tiene un design system completo (23 componentes UI, SCSS 7-1, hooks custom) con datos mockeados inline. El proyecto real comparte React 19 + Vite 7 + React Router v7 + SCSS + Lucide + dnd-kit, pero usa Apollo Client, Zustand, React Hook Form + Yup, i18next y PropTypes. El objetivo es migrar los componentes y páginas rediseñados al proyecto real.

## Estrategia: Migrar por capas, de adentro hacia afuera

### Capa 1 — Design System (componentes UI puros, migración directa)

Los 23 componentes de `src/components/ui/` + sus SCSS son **portables tal cual** porque no tienen dependencias de datos. Copiarlos al proyecto real adaptando solo:
- Agregar PropTypes a cada componente
- Wrappear strings visibles con `t()` de i18next (labels, placeholders, textos de EmptyState, etc.)
- Verificar que las variables SCSS (`$color-primary-500`, etc.) coincidan con el design system real

**Componentes a migrar:** Button, Input, Select, Datepicker, Timepicker, Modal, Table, Card, DataRow, StatusBadge, StatusProgress, Alert, ConfirmModal, Toast, Tooltip, FilterToolbar, CollapsibleSection, Fab, BackButton, EmptyState, QuickAccessCard, TristateIcon, CategoriesModal.

### Capa 2 — Layout y Auth (adaptar a Zustand)

- `AppLayout`, `Header`, `Sidebar` → migrar adaptando al store de Zustand en lugar de AuthContext
- `AdminOnly`, `UserOnly`, `EmployeeOnly`, `AdminRoute` → cambiar `useAuth()` para que lea del store Zustand en vez de Context
- `roles.js` → Probablemente el proyecto real ya tenga roles desde el backend; adaptar la lógica

### Capa 3 — Hooks (reemplazar o adaptar)

| Hook mockup | Acción en proyecto real |
|---|---|
| `useAuth` | Reescribir como wrapper del store Zustand |
| `useToast` | Reescribir como wrapper del store Zustand |
| `useTableSort` | Migrar tal cual (lógica pura, sin dependencias) |
| `useListFilters` | Migrar tal cual, pero conectar filtros a variables de query Apollo |
| `useFormValidation` | **Descartar** — reemplazar por React Hook Form + Yup schemas |
| `useFormWithReset` | **Descartar** — React Hook Form tiene `reset()` nativo |
| `useClickOutside` | Migrar tal cual (lógica pura) |

### Capa 4 — Páginas (el trabajo más pesado)

Cada página necesita 3 transformaciones:

1. **Datos**: Reemplazar constantes mock por queries Apollo
   ```jsx
   // Antes (mockup)
   const PRODUCTS = [{ id: 1, name: '...' }]

   // Después (real)
   const { data, loading, error } = useQuery(GET_PRODUCT_LIST)
   ```

2. **Formularios**: Reemplazar `useState` + `handleChange` por React Hook Form
   ```jsx
   // Antes (mockup)
   const [formData, setFormData] = useState({...})
   const handleChange = (e) => setFormData({...})

   // Después (real)
   const { register, handleSubmit, formState: { errors } } = useForm({
     resolver: yupResolver(productSchema)
   })
   ```

3. **Textos**: Wrappear strings con `t()`
   ```jsx
   // Antes: <h1>Productos</h1>
   // Después: <h1>{t('products.title')}</h1>
   ```

**Orden sugerido de migración de páginas** (menor a mayor complejidad):
1. Home (dashboard) — pocas dependencias de datos
2. ProductList / ProductDetail — patrón CRUD base
3. CustomerList / CustomerDetail — similar a productos
4. OrderList / OrderDetail — la más compleja (múltiples entidades relacionadas)
5. Payments, Prices, Events, Users — seguir el patrón ya establecido

### Capa 5 — Estilos SCSS

- Copiar la estructura `styles/` completa (7-1 pattern)
- Mergear con el design system SCSS existente del proyecto real
- Resolver conflictos de variables (colores, tipografía, spacing)
- Si el proyecto real ya tiene un `_variables.scss`, hacer un mapping entre los tokens

## Enfoque práctico recomendado

**No migrar todo de golpe.** Seguir este flujo por cada página:

1. Copiar los componentes UI que la página necesita (si no están ya migrados)
2. Copiar los SCSS correspondientes
3. Copiar el JSX de la página como base
4. Reemplazar mock data por queries Apollo (los campos ya coinciden con el schema GraphQL)
5. Reemplazar forms manuales por React Hook Form + Yup
6. Envolver strings en `t()`
7. Agregar PropTypes
8. Testear

## Ventaja clave

Los datos mock del mockup ya están **estructurados exactamente como el schema GraphQL** del backend real (por diseño, según CLAUDE.md). Esto significa que la estructura JSX que renderiza esos datos **no necesita cambios** — solo cambia la fuente de datos (de constante a query Apollo).

## Verificación

- Cada componente migrado debe renderizar igual visualmente que en el mockup
- Los formularios deben validar con Yup igual que validaban con los hooks custom
- Las queries Apollo deben devolver datos con la misma forma que los mocks
- Los textos i18n deben verse igual que los strings hardcoded
