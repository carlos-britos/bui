---
name: prompt-to-front
description: Genera un prompt de migración para llevar un archivo del mockup al proyecto frontend real
user-invocable: true
allowed-tools: Read, Grep, Glob
argument-hint: <ruta-del-archivo>
---

# Prompt to Front — Generador de prompts de migración

Cuando el usuario ejecute `/prompt-to-front <ruta>`, genera un **prompt de migración completo y autocontenido** que pueda usarse en el proyecto frontend real para implementar la migración del archivo sin acceso al mockup.

## Flujo de ejecución

### Paso 1 — Validar argumento

Si no se proporcionó una ruta de archivo como argumento, pedir al usuario que la proporcione. Ejemplo de uso correcto: `/prompt-to-front src/components/ui/Button/Button.jsx`

### Paso 2 — Leer el archivo fuente

Leer el archivo completo pasado como argumento usando la herramienta Read.

### Paso 3 — Clasificar el tipo de archivo

Determinar la categoría del archivo según su ruta y contenido:

| Categoría | Criterio de detección |
|-----------|----------------------|
| **Componente UI** | Está en `src/components/ui/` — componente reutilizable del design system |
| **Componente de layout** | Está en `src/components/layout/` — Header, Sidebar, wrappers |
| **Componente de auth** | Está en `src/components/auth/` — AdminOnly, UserOnly, guards |
| **Componente de feature** | Está en `src/components/` pero fuera de `ui/`, `layout/`, `auth/` |
| **Página** | Está en `src/pages/` — vista completa con datos y lógica de negocio |
| **Hook** | Está en `src/hooks/` o es un archivo `use*.js` |
| **Contexto** | Está en `src/context/` |
| **Config/Util** | Está en `src/config/`, `src/utils/`, `src/helpers/` |
| **Estilos** | Archivo `.css` o `.scss` |
| **Router** | Está en `src/router/` |
| **Mock data** | Está en `src/data/` o `src/mocks/` |

### Paso 4 — Buscar archivos relacionados

Buscar y leer archivos directamente relacionados con el archivo fuente:

1. **Estilos asociados**: Buscar archivos `.css` o `.scss` en el mismo directorio o con el mismo nombre base
2. **Componentes hijos**: Buscar imports de componentes locales dentro del archivo (imports relativos `./` o `../`)
3. **Hooks personalizados**: Buscar imports de hooks del proyecto (`from '../../hooks/` o similar)
4. **Mock data**: Buscar imports de datos mock (`from '../../data/` o similar)
5. **Componentes UI del design system**: Listar todos los componentes de `src/components/ui/` que el archivo importa (solo listar nombres, no incluir su código)
6. **Contextos**: Buscar imports de contextos (`useAuth`, `useTheme`, etc.)

Leer el contenido completo de los archivos relacionados encontrados (estilos, hooks personalizados, mock data, componentes hijos locales). NO leer los componentes UI del design system — solo listar cuáles se usan.

### Paso 5 — Buscar schema GraphQL (solo si es página o componente de feature)

Si el archivo es una **página** o **componente de feature que maneja datos**, identificar qué entidad del negocio maneja y buscar la sección correspondiente en `docs/graphiql/graphql_api.md`.

Para identificar la entidad:
- `src/pages/products/` → buscar sección de Productos
- `src/pages/orders/` → buscar sección de Órdenes
- `src/pages/clients/` → buscar sección de Companies/Clients
- `src/pages/events/` → buscar sección de Eventos
- `src/pages/payments/` → buscar sección de Pagos
- `src/pages/price-lists/` → buscar sección de Listas de Precio
- `src/pages/stock/` → buscar sección de Stock
- `src/pages/users/` → buscar sección de Usuarios

Buscar con Grep en `docs/graphiql/graphql_api.md` las queries y mutations relevantes para esa entidad. Extraer:
- Las queries de listado y detalle (campos de retorno completos)
- Las mutations de CRUD (variables/inputs completos)
- Los tipos GraphQL involucrados

### Paso 6 — Generar el prompt de migración

Generar el prompt de salida directamente como texto en la respuesta. El prompt debe ser **autocontenido** y seguir exactamente esta estructura:

---

````markdown
# Migración: {nombre del archivo}

## 1. Resumen

**Archivo:** `{ruta completa}`
**Tipo:** {categoría del paso 3}
**Descripción:** {descripción breve de qué hace el archivo — 1-2 oraciones}

## 2. Stack del proyecto destino

El proyecto frontend real usa:
- **React 19** + **Vite 7**
- **Apollo Client** + `apollo-upload-client` para GraphQL
- **Zustand** para estado global de UI
- **React Router v7** para routing
- **React Hook Form** + **Yup** para formularios y validación
- **@dnd-kit** para drag & drop
- **lucide-react** para iconos
- **i18next** para internacionalización (todos los textos deben ser traducibles)
- **PropTypes** para validación de props en componentes
- **SCSS** con design system propio (variables, mixins, tokens)

## 3. Código fuente del mockup

### {nombre del archivo}

```{extensión}
{código fuente completo del archivo}
```

{Para cada archivo relacionado encontrado en el paso 4:}

### {nombre del archivo relacionado}

```{extensión}
{código fuente completo del archivo relacionado}
```

## 4. Componentes del design system utilizados

Este archivo usa los siguientes componentes del design system del mockup. Verificar si existen equivalentes en el proyecto destino:

- `{ComponenteUI1}` — {breve descripción de cómo se usa}
- `{ComponenteUI2}` — {breve descripción de cómo se usa}
- ...

## 5. Schema GraphQL

{SOLO incluir esta sección si se encontraron queries/mutations en el paso 5}

### Queries relevantes

```graphql
{queries completas con campos de retorno}
```

### Mutations relevantes

```graphql
{mutations completas con variables e inputs}
```

## 6. Instrucciones de migración

{Generar instrucciones específicas según la categoría del archivo. Usar la subsección correspondiente:}

### Para Componente UI puro:
- Agregar **PropTypes** a todas las props con tipos exactos
- Envolver todos los textos visibles con `t()` de i18next para internacionalización
- Mantener la misma API de props — los consumidores no deben necesitar cambios
- Migrar estilos CSS a SCSS usando las variables y mixins del design system existente
- Si el componente usa `className` condicional, mantener el mismo patrón
- Verificar si ya existe un componente equivalente en el proyecto destino antes de crear uno nuevo

### Para Página con datos (listado, detalle):
- Reemplazar **todo mock data** por `useQuery` de Apollo Client con la query GraphQL documentada
- Implementar estados de loading, error y empty usando los patrones del proyecto destino
- Si la página tiene filtros, implementarlos como variables de la query Apollo
- Si la página tiene ordenamiento, implementarlo con `orderBy` en la query
- Si la página tiene paginación, implementar cursor-based o offset pagination según la API

### Para Página con formularios (crear, editar):
- Migrar el formulario a **React Hook Form** (`useForm`, `Controller`, `handleSubmit`)
- Agregar validación con **Yup** schema (`yup.object().shape({...})`)
- Conectar el submit a `useMutation` de Apollo Client con la mutation GraphQL documentada
- Manejar errores de la mutation (el backend devuelve `TipoEsperado | BaseError`)
- Implementar feedback visual: loading en botón de submit, toast de éxito/error
- Si hay campos de archivo/imagen, usar `apollo-upload-client`

### Para Hook:
- Evaluar si el hook debe **migrarse tal cual**, **adaptarse** al stack del destino, o **descartarse** porque el stack ya ofrece esa funcionalidad
- Si el hook maneja estado global, considerar migrarlo a un store de **Zustand**
- Si el hook hace fetch de datos, reemplazar por un hook de Apollo (`useQuery`/`useMutation`)
- Si el hook es de utilidad UI pura (toggle, debounce, etc.), migrar directamente

### Para SCSS/CSS:
- Convertir a SCSS si el archivo es CSS plano
- Reemplazar valores hardcodeados por variables del design system (`$color-primary`, `$spacing-md`, etc.)
- Verificar si los estilos ya existen parcialmente en el proyecto destino y mergear
- Mantener la misma estructura BEM de clases CSS
- Adaptar media queries a los breakpoints definidos en el design system

### Para Config/Util:
- Adaptar las constantes y configuraciones al entorno del proyecto destino
- Si hay datos hardcodeados que vendrán del backend, marcarlos con un TODO
- Mantener los mismos nombres de exportación para minimizar cambios en importadores

## 7. Verificación sobre archivo existente

**IMPORTANTE:** Antes de crear o sobrescribir archivos, verificar si ya existe un archivo con el mismo nombre o propósito en el proyecto destino.

- Si **ya existe**: comparar ambas versiones, identificar diferencias, y **mergear** las funcionalidades nuevas del mockup con el código existente. No reemplazar ciegamente.
- Si **no existe**: crear el archivo nuevo siguiendo las convenciones de naming y estructura del proyecto destino.

## 8. Checklist de validación

Después de implementar la migración, verificar:

- [ ] El archivo compila sin errores TypeScript/ESLint
- [ ] Todos los textos visibles están envueltos en `t()` para i18next
- [ ] Los componentes tienen PropTypes definidos
- [ ] Los datos vienen de Apollo queries, no de mock data
- [ ] Los formularios usan React Hook Form + Yup
- [ ] Los estilos usan variables SCSS del design system
- [ ] La funcionalidad visual es idéntica al mockup
- [ ] Los estados de loading, error y empty están implementados
- [ ] La navegación entre páginas funciona correctamente
- [ ] El componente/página se renderiza correctamente en ambos temas (claro/oscuro)
````

---

## Notas importantes

- **Autocontenido**: El prompt generado debe incluir TODO el código fuente necesario. Quien lo reciba no tiene acceso al mockup.
- **No resumir código**: Incluir el código fuente COMPLETO de cada archivo, nunca resúmenes ni fragmentos parciales.
- **Priorizar archivos pequeños relacionados**: Si un archivo CSS o hook tiene menos de 100 líneas, incluirlo siempre. Si tiene más, incluirlo también pero con un comentario indicando su tamaño.
- **Adaptar las instrucciones**: Las instrucciones de migración de la sección 6 deben adaptarse al tipo de archivo. No incluir instrucciones de formularios para un componente UI puro, por ejemplo. Incluir SOLO las subsecciones relevantes para el tipo de archivo.
- **Ser específico en las instrucciones**: En vez de decir "migrar a Apollo", incluir la query/mutation exacta que debe usarse y cómo mapear los datos de la query a los props/estado del componente.
- **Formato de salida**: Generar el prompt como un bloque de markdown completo directamente en la respuesta. No crear archivos — solo imprimir el resultado.
