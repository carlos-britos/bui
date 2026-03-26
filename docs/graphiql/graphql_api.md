# Zisha Backend - GraphQL API

Documentación completa del API GraphQL para la plataforma ERP/e-commerce Zisha.

## Tabla de Contenidos

- [Introducción](#introducción)
- [Autenticación](#autenticación)
- [Patrón de Respuestas](#patrón-de-respuestas)
- [Enums](#enums)
- [Tipos de Datos](#tipos-de-datos)
- [Input Types](#input-types)
- [Queries](#queries)
- [Mutations](#mutations)

---

## Introducción

### Descripción General

Zisha Backend es un API GraphQL construido con Ruby on Rails 7.2.1 en modo API-only. La arquitectura está basada en dos capas:

1. **tenacity_core**: Gema interna (v0.12.0.3) alojada en GitHub Packages que proporciona los modelos base y funcionalidades core:
   - Users, AdminUsers, Clients
   - Products, ProductCategories, ProductCharacteristics, ProductBundles
   - Orders, OrderLines, Events, ExtraCosts
   - Companies, CompanyCategories
   - Stocks, StockConditions
   - Payments, PaymentMethods
   - Prices, PriceLists
   - Shipments
   - Drivers, DriverLicenses

2. **zisha-backend**: Capa de aplicación que extiende y personaliza las funcionalidades de tenacity_core:
   - Extensiones de Products (campos cmb, pax)
   - Gestión de contraseñas (reset password con email)
   - Sobrescrituras de queries y mutations específicas

### Endpoint GraphQL

```
POST /graphql
```

### GraphiQL IDE

Disponible en desarrollo:
```
GET /graphiql
```

### Tecnologías

- GraphQL::Dataloader para carga optimizada de datos
- Relay-style object identification para queries
- Union types para respuestas de mutaciones
- CanCanCan para autorización basada en roles

---

## Autenticación

### JWT Bearer Token

La autenticación se realiza mediante JWT tokens pasados en el header `Authorization`.

#### Cómo obtener un token

1. **Login de Usuario Regular**:
```graphql
mutation Login($credentials: AUTH_PROVIDER_CREDENTIALS!) {
  login(credentials: $credentials) {
    session {
      token
      updatedAt
      user {
        id
        email
        role
        client {
          id
          name
        }
      }
    }
    errors {
      message
      status
    }
  }
}
```

Variables:
```json
{
  "credentials": {
    "email": "user@example.com",
    "password": "password123"
  }
}
```

2. **Login de Administrador**:
```graphql
mutation LoginAdmin($credentials: AUTH_PROVIDER_CREDENTIALS!) {
  loginAdminUser(credentials: $credentials) {
    session {
      token
      updatedAt
      user {
        id
        email
        role
      }
    }
    errors {
      message
      status
    }
  }
}
```

#### Uso del token

Incluir en todas las solicitudes posteriores:
```
Authorization: Bearer {token}
```

#### Contexto disponible

En cada operación GraphQL, el contexto contiene:
- `current_user`: Usuario actual (User o AdminUser)
- `current_role`: Rol del usuario (string)
- `operation_name`: Nombre de la operación
- `request_id`: ID único de la solicitud

### Roles Disponibles

**Usuarios Regulares (UserRole)**:
- `user`
- `truck_driver`
- `office_worker`
- `mechanic`
- `customer_support`

**Administradores (AdminRole)**:
- `admin`
- `super_admin`

---

## Patrón de Respuestas

### Respuestas de Mutaciones (Union Types)

Las mutaciones devuelven tipos union: `Success | BaseError`

#### Ejemplo de respuesta exitosa:

```json
{
  "data": {
    "createProduct": {
      "__typename": "Product",
      "id": 123,
      "name": "Producto Nuevo",
      "sku": "SKU-123"
    }
  }
}
```

#### Ejemplo de respuesta con error:

```json
{
  "data": {
    "createProduct": {
      "__typename": "BaseError",
      "errors": [
        {
          "message": "Campo inválido",
          "detail": "El SKU ya existe en el sistema",
          "status": "DUPLICATE_SKU"
        }
      ]
    }
  }
}
```

### Estructura de BaseError

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `errors` | Array[Error] | Lista de errores |

### Estructura de Error

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `message` | String | Mensaje de error principal |
| `detail` | String | Detalle adicional del error |
| `status` | String | Código de estado del error |

### Respuestas de Delete

Las operaciones de delete devuelven un tipo especial:

```graphql
type DeleteRecordResponse {
  success: Boolean!
  message: String
}
```

---

## Enums

### UserRole

Roles disponibles para usuarios regulares:

```graphql
enum UserRole {
  user
  truck_driver
  office_worker
  mechanic
  customer_support
}
```

### AdminRole

Roles disponibles para administradores:

```graphql
enum AdminRole {
  admin
  super_admin
}
```

### OrderStatus

Estados disponibles para órdenes:

```graphql
enum OrderStatus {
  draft
  pending
  confirmed
  in_delivery
  delivered
  cancelled
  returned_missing_or_damaged
}
```

### EventCheckStatus

Estados de verificación de líneas de orden en eventos:

```graphql
enum EventCheckStatus {
  not_ready                       # 0 - No listo
  issue_or_rented_return_pending  # 1 - Problema o devolución de alquiler pendiente
  ready                           # 2 - Listo
}
```

### DeliveryMethod

Métodos de entrega disponibles:

```graphql
enum DeliveryMethod {
  standard
  express
  pickup
}
```

---

## Tipos de Datos

### Product

Tipo base extendido en zisha-backend con campos adicionales.

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `id` | Int | No | Identificador único |
| `sku` | String | Sí | Código SKU |
| `code` | String | Sí | Código del producto |
| `name` | String | No | Nombre del producto |
| `description` | String | Sí | Descripción |
| `brand` | String | Sí | Marca |
| `height` | Float | Sí | Alto |
| `heightUnit` | String | Sí | Unidad de alto |
| `width` | Float | Sí | Ancho |
| `widthUnit` | String | Sí | Unidad de ancho |
| `length` | Float | Sí | Largo |
| `lengthUnit` | String | Sí | Unidad de largo |
| `weight` | Float | Sí | Peso |
| `weightUnit` | String | Sí | Unidad de peso |
| `radio` | Float | Sí | Radio |
| `radioUnit` | String | Sí | Unidad de radio |
| `enabled` | Boolean | No | Producto habilitado |
| `deleted` | Boolean | No | Producto eliminado |
| `order` | Int | Sí | Orden de visualización |
| `picture` | String | Sí | URL de imagen principal |
| `smallPicture` | String | Sí | URL de imagen pequeña |
| `mediumPicture` | String | Sí | URL de imagen mediana |
| `thumbPicture` | String | Sí | URL de thumbnail |
| `galleryPictures` | [String] | Sí | URLs de galería de imágenes |
| `smallGalleryPictures` | [String] | Sí | Galería de imágenes pequeñas |
| `mediumGalleryPictures` | [String] | Sí | Galería de imágenes medianas |
| `thumbGalleryPictures` | [String] | Sí | Galería de thumbnails |
| `galleryPictureBlobSignedIds` | [String] | No | IDs de blobs firmados de galería |
| `galleryPictureDescriptions` | [String] | No | Descripciones de imágenes de galería |
| `productInfo` | String | Sí | Información adicional |
| `productCategory` | ProductCategory | No | Categoría asociada |
| `productCharacteristics` | [ProductCharacteristic] | Sí | Características del producto |
| `stock` | Stock | Sí | Información de stock |
| `cmb` | Float | Sí | **[ZISHA]** Volumen en CBM |
| `pax` | Float | Sí | **[ZISHA]** Capacidad en PAX |

### ZishaProduct

Extensión de Product con campos específicos de Zisha:

```graphql
type ZishaProduct {
  # Todos los campos de Product más:
  cmb: Float
  pax: Float
}
```

### ProductCategory

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `id` | Int | No | Identificador único |
| `name` | String | No | Nombre de la categoría |
| `description` | String | Sí | Descripción |
| `picture` | String | Sí | URL de imagen |
| `enabled` | Boolean | No | Categoría habilitada |
| `parent` | ProductCategory | Sí | Categoría padre |
| `children` | [ProductCategory] | Sí | Subcategorías |
| `products` | [Product] | Sí | Productos en esta categoría |

### ProductCharacteristic

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `id` | Int | No | Identificador único |
| `name` | String | No | Nombre de la característica |
| `description` | String | Sí | Descripción |
| `enabled` | Boolean | No | Característica habilitada |
| `product` | Product | No | Producto asociado |

### ProductBundle

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `id` | Int | No | Identificador único |
| `name` | String | No | Nombre del bundle |
| `description` | String | Sí | Descripción |
| `enabled` | Boolean | No | Bundle habilitado |
| `picture` | String | Sí | URL de imagen |
| `smallPicture` | String | Sí | URL de imagen pequeña |
| `mediumPicture` | String | Sí | URL de imagen mediana |
| `thumbPicture` | String | Sí | URL de thumbnail |
| `productBundleItems` | [ProductBundleItem] | Sí | Items del bundle |

### ProductBundleItem

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `id` | Int | No | Identificador único |
| `product` | Product | No | Producto en el bundle |
| `quantity` | Float | Sí | Cantidad del producto |

### Order

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `id` | Int | No | Identificador único |
| `user` | User | Sí | Usuario que realizó la orden |
| `adminUser` | AdminUser | Sí | Administrador responsable |
| `paymentMethod` | PaymentMethod | No | Método de pago |
| `totalPrice` | Float | Sí | Precio total |
| `status` | String | No | Estado de la orden |
| `orderType` | String | No | Tipo de orden |
| `notes` | String | Sí | Notas adicionales |
| `startDate` | Date | No | Fecha de inicio |
| `endDate` | Date | No | Fecha de fin |
| `orderLines` | [OrderLine] | Sí | Líneas de la orden |
| `shipments` | [Shipment] | Sí | Envíos asociados |
| `event` | Event | Sí | Evento asociado |
| `totalRatio` | Float | Sí | Ratio total |
| `payments` | [Payment] | Sí | Pagos realizados |
| `paymentsStatus` | String | No | Estado de los pagos (up-to-date, owed, credit-balance) |
| `extraCost` | ExtraCost | Sí | Costos extras |
| `company` | Company | Sí | Empresa asociada |
| `canBeEdited` | Boolean | No | Puede ser editada |
| `stockErrors` | [BaseError] | Sí | Errores de stock |
| `priceModifierPercent` | Float | Sí | Modificador de precio en porcentaje |
| `calculateIva` | Boolean | No | Calcular IVA |
| `createdAt` | DateTime | No | Fecha de creación |

### OrderLine

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `id` | Int | No | Identificador único |
| `productName` | String | No | Nombre del producto |
| `comments` | String | Sí | Comentarios |
| `productCharacteristicName` | String | Sí | Nombre de la característica |
| `unitPrice` | Float | Sí | Precio unitario |
| `quantity` | Float | Sí | Cantidad |
| `stockOverride` | Boolean | No | Indica si se forzó la asignación de stock (override manual) |
| `hasDamagedItems` | Boolean | No | Indica si la línea tiene items dañados reportados |
| `damagedQuantity` | Float | No | Cantidad total de items dañados en la línea |
| `totalOrderLinePrice` | Float | Sí | Precio total de la línea |
| `product` | Product | Sí | Producto asociado |
| `productCharacteristic` | ProductCharacteristic | Sí | Característica asociada |
| `productBundle` | ProductBundle | Sí | Bundle asociado |
| `productBundleQuantity` | Float | Sí | Cantidad del bundle |
| `order` | Order | No | Orden asociada |
| `stockLine` | StockLine | Sí | Línea de stock |

> **[ZISHA]** En Zisha, el campo `product` dentro de `orderLines` retorna `ZishaProduct`, lo que permite acceder a los campos `cmb` y `pax` directamente desde las líneas de orden.

### Event

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `id` | ID | No | Identificador único |
| `name` | String | Sí | Nombre del evento |
| `description` | String | Sí | Descripción |
| `deliveryMethod` | String | Sí | Método de entrega |
| `deliveryDatetime` | DateTime | Sí | Fecha y hora de entrega |
| `returnDatetime` | DateTime | Sí | Fecha y hora de devolución |
| `city` | String | Sí | Ciudad |
| `shippingCost` | Float | Sí | Costo de envío |
| `order` | Order | Sí | Orden asociada |
| `orderNotes` | String | Sí | Notas de la orden asociada |
| `orderLineObservations` | [EventOrderLineObservation] | Sí | Observaciones de líneas de orden para el evento |
| `enabled` | Boolean | No | Evento habilitado |

### EventOrderLineObservation

Representa la observación de una línea de orden en el contexto de un evento. Se usa para registrar el estado de verificación de cada línea de orden en un evento.

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `orderLineId` | Int | No | ID de la línea de orden |
| `productId` | Int | Sí | ID del producto |
| `productName` | String | Sí | Nombre del producto |
| `comments` | String | Sí | Comentarios de la línea de orden |
| `checkStatus` | String | No | Estado de verificación del evento (`not_ready`, `issue_or_rented_return_pending`, `ready`) |

### ExtraCost

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `id` | ID | No | Identificador único |
| `operatingCosts` | Float | Sí | Costos operativos |
| `lateFees` | Float | Sí | Multas por retraso |
| `outstandingDebt` | Float | Sí | Deuda pendiente |

### User

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `id` | Int | No | Identificador único |
| `email` | String | No | Email |
| `role` | String | No | Rol del usuario |
| `client` | Client | Sí | Cliente asociado |
| `session` | Session | Sí | Sesión actual |

### AdminUser

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `id` | Int | No | Identificador único |
| `email` | String | No | Email |
| `name` | String | Sí | Nombre |
| `lastname` | String | Sí | Apellido |
| `role` | String | No | Rol de administrador |
| `session` | Session | Sí | Sesión actual |

### Session

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `token` | String | No | Token JWT |
| `updatedAt` | DateTime | Sí | Fecha de actualización |
| `user` | User | No | Usuario asociado |

### Client

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `id` | Int | No | Identificador único |
| `name` | String | Sí | Nombre |
| `lastname` | String | Sí | Apellido |
| `roleDescription` | String | Sí | Descripción del rol |
| `prefix` | Int | Sí | Prefijo telefónico |
| `contactNumber` | BigInt | Sí | Número de contacto |
| `email` | String | No | Email |
| `picture` | String | Sí | URL de imagen |
| `enabled` | Boolean | Sí | Cliente habilitado |
| `clientCategory` | ClientCategory | No | Categoría de cliente |
| `company` | Company | Sí | Empresa asociada |
| `user` | User | Sí | Usuario asociado |

### ClientCategory

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `id` | Int | No | Identificador único |
| `name` | String | Sí | Nombre |
| `description` | String | Sí | Descripción |
| `rgbCode` | String | Sí | Código RGB |
| `enabled` | Boolean | Sí | Categoría habilitada |

### Company

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `id` | Int | No | Identificador único |
| `legalName` | String | Sí | Razón social |
| `tradeName` | String | No | Nombre comercial |
| `corporateName` | String | No | Nombre corporativo |
| `cuilCuit` | String | Sí | CUIL/CUIT |
| `fiscalCondition` | String | Sí | Condición fiscal |
| `fiscalAddress` | String | Sí | Domicilio fiscal |
| `address` | String | No | Domicilio |
| `zipCode` | String | No | Código postal |
| `email` | String | Sí | Email |
| `picture` | String | Sí | URL de imagen |
| `notes` | String | Sí | Notas |
| `phones` | String | Sí | Teléfonos |
| `country` | String | Sí | País |
| `state` | String | Sí | Provincia |
| `city` | String | Sí | Ciudad |
| `website` | String | Sí | Sitio web |
| `instagram` | String | Sí | Instagram |
| `facebook` | String | Sí | Facebook |
| `twitter` | String | Sí | Twitter |
| `enabled` | Boolean | No | Empresa habilitada |
| `deleted` | Boolean | No | Empresa eliminada |
| `companyCategory` | CompanyCategory | Sí | Categoría de empresa |
| `clients` | [Client] | Sí | Clientes asociados |

### CompanyCategory

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `id` | Int | No | Identificador único |
| `name` | String | No | Nombre |
| `description` | String | Sí | Descripción |
| `rgbCode` | String | Sí | Código RGB |
| `enabled` | Boolean | No | Categoría habilitada |
| `companies` | [Company] | Sí | Empresas en esta categoría |

### PriceList

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `id` | Int | No | Identificador único |
| `name` | String | No | Nombre |
| `description` | String | Sí | Descripción |
| `startDate` | DateTime | No | Fecha de inicio |
| `endDate` | DateTime | No | Fecha de fin |
| `enabled` | Boolean | Sí | Lista de precios habilitada |
| `adminUser` | AdminUser | No | Administrador que creó |
| `priceListItems` | [PriceListItem] | Sí | Items de precios |

### PriceListItem

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `id` | Int | No | Identificador único |
| `product` | Product | No | Producto |
| `price` | Price | Sí | Precio del producto |

### Price

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `id` | Int | No | Identificador único |
| `value` | Float | No | Valor del precio |

### Stock

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `id` | Int | No | Identificador único |
| `value` | Float | Sí | Cantidad total |
| `product` | Product | No | Producto |
| `stockConditions` | [StockCondition] | No | Condiciones de stock |

### StockCondition

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `id` | Int | No | Identificador único |
| `name` | String | No | Nombre de la condición |
| `description` | String | Sí | Descripción |
| `value` | Float | Sí | Cantidad en esta condición |
| `type` | StockConditionTypeType | No | Tipo de condición |

### StockConditionTypeType

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `id` | Int | No | Identificador único |
| `name` | String | No | Nombre del tipo |
| `description` | String | Sí | Descripción del tipo |

### ReturnStockConditionsConfig

Configuración de condiciones de stock para devoluciones con daños. Contiene los IDs de condiciones de stock válidas para operaciones de devolución.

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `sourceConditionTypeIds` | [Int] | No | IDs de condiciones de stock origen (configurados vía env `STOCK_CONDITIONS_FOR_RENT_IDS`) |
| `sourceConditionTypes` | [StockConditionTypeType] | No | Tipos de condición de stock origen |
| `brokenConditionTypeId` | Int | Sí | ID de la condición de stock para items rotos (configurado vía env `STOCK_BROKEN_CONDITION_TYPE_ID`) |
| `brokenConditionType` | StockConditionTypeType | Sí | Tipo de condición de stock para items rotos |

### Payment

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `id` | Int | No | Identificador único |
| `amount` | Float | No | Monto pagado |
| `paymentMethod` | String | Sí | Método de pago |
| `notes` | String | Sí | Notas |
| `attachment` | String | Sí | URL del comprobante |
| `paymentLogs` | [PaymentLog] | Sí | Registro de cambios |
| `createdAt` | DateTime | No | Fecha de creación |
| `updatedAt` | DateTime | No | Fecha de actualización |

### PaymentMethod

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `id` | Int | No | Identificador único |
| `name` | String | No | Nombre del método |
| `description` | String | No | Descripción |
| `enabled` | Boolean | No | Método habilitado |

### Shipment

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `id` | ID | No | Identificador único |
| `deliveryMethod` | DeliveryMethod | No | Método de entrega |
| `origin` | Origin | No | Origen del envío |
| `destination` | Destination | No | Destino del envío |
| `order` | Order | No | Orden asociada |

### Origin

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `id` | ID | No | Identificador único |
| `address` | String | No | Dirección |
| `city` | String | No | Ciudad |
| `country` | String | No | País |

### Destination

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `id` | ID | No | Identificador único |
| `address` | String | No | Dirección |
| `city` | String | No | Ciudad |
| `country` | String | No | País |

### DeliveryMethod

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `id` | ID | No | Identificador único |
| `name` | String | No | Nombre del método |

### Driver

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `id` | Int | No | Identificador único |
| `names` | String | No | Nombres del conductor |

### DriverLicense

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `id` | Int | No | Identificador único |
| `number` | String | No | Número de licencia |

---

## Input Types

### AUTH_PROVIDER_CREDENTIALS

Para login de usuarios regulares y administradores:

```graphql
input AUTH_PROVIDER_CREDENTIALS {
  email: String!
  password: String!
}
```

### AUTH_PROVIDER_CREDENTIALS_USER_CREATE

Para crear un usuario regular:

```graphql
input AUTH_PROVIDER_CREDENTIALS_USER_CREATE {
  email: String!
  password: String!
  role: UserRole!
}
```

### AUTH_PROVIDER_CREDENTIALS_ADMIN_CREATE

Para crear un administrador:

```graphql
input AUTH_PROVIDER_CREDENTIALS_ADMIN_CREATE {
  email: String!
  password: String!
  role: AdminRole!
}
```

### PRODUCT_DATA

Datos para crear/actualizar un producto base:

```graphql
input PRODUCT_DATA {
  name: String!
  sku: String
  code: String
  description: String
  brand: String
  height: Float
  heightUnit: String
  width: Float
  widthUnit: String
  length: Float
  lengthUnit: String
  weight: Float
  weightUnit: String
  radio: Float
  radioUnit: String
  enabled: Boolean!
  productCategoryId: Int!
  order: Int
  picture: Upload
  galleryPictures: [Upload!]
  galleryPictureDescriptions: [String!]
  productInfo: String
}
```

### ZISHA_PRODUCT_DATA

Extensión de PRODUCT_DATA con campos específicos de Zisha:

```graphql
input ZISHA_PRODUCT_DATA {
  # Todos los campos de PRODUCT_DATA más:
  cmb: Float
  pax: Float
}
```

### PRODUCT_CATEGORY_DATA

Datos para crear/actualizar una categoría de producto:

```graphql
input PRODUCT_CATEGORY_DATA {
  name: String!
  description: String
  enabled: Boolean!
  picture: Upload
  parentId: Int
}
```

### ORDER_DATA

Datos para crear/actualizar una orden:

```graphql
input ORDER_DATA {
  paymentMethodId: Int!
  totalPrice: Float
  status: String
  orderType: String!
  notes: String
  startDate: Date!
  endDate: Date!
  priceModifierPercent: Float
  calculateIva: Boolean
  userId: Int
  adminUserId: Int
  companyId: Int
  orderLines: [ORDER_LINE_DATA!]
  event: EVENT_DATA
  extraCost: EXTRA_COST_DATA
}
```

### ORDER_LINE_DATA

Datos para líneas de orden:

```graphql
input ORDER_LINE_DATA {
  productId: Int!
  productCharacteristicId: Int
  productBundleId: Int
  quantity: Float!
  unitPrice: Float!
  comments: String
}
```

### EVENT_DATA

Datos para crear eventos (asociados a una orden):

```graphql
input EVENT_DATA {
  name: String!
  description: String
  city: String
  deliveryMethod: String
  deliveryDatetime: ISO8601DateTime
  returnDatetime: ISO8601DateTime
  shippingCost: Float
}
```

### EVENT_UPDATE_DATA

Datos para actualizar eventos:

```graphql
input EVENT_UPDATE_DATA {
  name: String
  description: String
  city: String
  deliveryMethod: String
  deliveryDatetime: ISO8601DateTime
  returnDatetime: ISO8601DateTime
  shippingCost: Float
  enabled: Boolean
  orderNotes: String
  orderLineObservations: [EVENT_ORDER_LINE_OBSERVATION_INPUT]
}
```

### EVENT_ORDER_LINE_OBSERVATION_INPUT

Datos para observaciones de líneas de orden en eventos:

```graphql
input EVENT_ORDER_LINE_OBSERVATION_INPUT {
  orderLineId: ID!
  comments: String
  checkStatus: String  # Valores posibles: "not_ready", "issue_or_rented_return_pending", "ready"
}
```

### ORDER_RETURN_DAMAGED_ITEM_INPUT

Datos para reportar items dañados en una devolución de orden:

```graphql
input ORDER_RETURN_DAMAGED_ITEM_INPUT {
  orderLineId: ID!
  productId: ID!
  sourceStockConditionTypeId: ID!
  brokenQuantity: Float!
  comment: String
}
```

### EXTRA_COST_DATA

Datos para costos extras:

```graphql
input EXTRA_COST_DATA {
  operatingCosts: Float
  lateFees: Float
  outstandingDebt: Float
}
```

### PAYMENT_DATA

Datos para crear/actualizar pagos:

```graphql
input PAYMENT_DATA {
  amount: Float!
  paymentMethodId: Int!
  notes: String
  attachment: Upload
  orderId: Int!
}
```

### STOCK_CREATE_DATA

Datos para crear stock:

```graphql
input STOCK_CREATE_DATA {
  productId: Int!
  value: Float!
  stockConditions: [STOCK_CONDITION_DATA!]!
}
```

### STOCK_UPDATE_DATA

Datos para actualizar stock:

```graphql
input STOCK_UPDATE_DATA {
  value: Float
  stockConditions: [STOCK_CONDITION_DATA!]
}
```

### STOCK_CONDITION_DATA

Datos para condiciones de stock:

```graphql
input STOCK_CONDITION_DATA {
  name: String!
  description: String
  value: Float
  typeId: Int!
}
```

### SHIPMENT_DATA

Datos para crear/actualizar envíos:

```graphql
input SHIPMENT_DATA {
  deliveryMethodId: Int!
  originAddress: String!
  originCity: String!
  originCountry: String!
  destinationAddress: String!
  destinationCity: String!
  destinationCountry: String!
}
```

### FILTERS_INPUT

Filtros comunes para queries:

```graphql
input FILTERS_INPUT {
  orderBy: ORDER_BY_INPUT
  enabled: Boolean
  deleted: Boolean
  search: String
}
```

### ORDER_BY_INPUT

Parámetros de ordenamiento:

```graphql
input ORDER_BY_INPUT {
  field: String!
  direction: String!  # ASC o DESC
}
```

---

## Queries

### Gestión de Usuarios

#### getUsers

Obtener lista de usuarios regulares.

**Argumentos:**
- `filters`: FILTERS_INPUT (opcional)

**Retorna:** [User]

**Requiere autenticación:** Sí (admin)

**Ejemplo:**
```graphql
query GetUsers {
  getUsers {
    id
    email
    role
    client {
      id
      name
    }
  }
}
```

#### checkUserExistence

Verificar si un usuario existe por email.

**Argumentos:**
- `email`: String! (requerido)

**Retorna:** Boolean

**Requiere autenticación:** No

**Ejemplo:**
```graphql
query CheckUserExistence($email: String!) {
  checkUserExistence(email: $email)
}
```

#### getAdminUserProfile

Obtener el perfil del administrador actual.

**Argumentos:** Ninguno

**Retorna:** AdminUser

**Requiere autenticación:** Sí (admin)

**Ejemplo:**
```graphql
query GetAdminUserProfile {
  getAdminUserProfile {
    id
    email
    name
    lastname
    role
  }
}
```

#### getAdminUsers

Obtener lista de administradores.

**Argumentos:**
- `filters`: FILTERS_INPUT (opcional)

**Retorna:** [AdminUser]

**Requiere autenticación:** Sí (super_admin)

**Ejemplo:**
```graphql
query GetAdminUsers {
  getAdminUsers {
    id
    email
    name
    role
  }
}
```

### Gestión de Productos

#### getProductCategories

Obtener lista de categorías de productos.

**Argumentos:**
- `filters`: FILTERS_INPUT (opcional)

**Retorna:** [ProductCategory]

**Requiere autenticación:** No

**Nota:** Sobrescrita en zisha-backend para retornar ZishaProduct

**Ejemplo:**
```graphql
query GetProductCategories {
  getProductCategories {
    id
    name
    description
    enabled
    parent {
      id
      name
    }
    children {
      id
      name
    }
  }
}
```

#### getProductCategory

Obtener una categoría de producto específica.

**Argumentos:**
- `id`: Int! (requerido)

**Retorna:** ProductCategory

**Requiere autenticación:** No

**Nota:** Sobrescrita en zisha-backend

**Ejemplo:**
```graphql
query GetProductCategory($id: Int!) {
  getProductCategory(id: $id) {
    id
    name
    description
    products {
      id
      name
      sku
    }
  }
}
```

#### getProducts

Obtener lista de productos.

**Argumentos:**
- `filters`: FILTERS_INPUT (opcional)

**Retorna:** [Product] o [ZishaProduct]

**Requiere autenticación:** No

**Nota:** Sobrescrita en zisha-backend para retornar ZishaProduct con campos cmb y pax

**Ejemplo:**
```graphql
query GetProducts($filters: FILTERS_INPUT) {
  getProducts(filters: $filters) {
    id
    name
    sku
    description
    enabled
    productCategory {
      id
      name
    }
    stock {
      value
    }
    # Campos específicos de Zisha:
    cmb
    pax
  }
}
```

#### getProduct

Obtener un producto específico.

**Argumentos:**
- `id`: Int! (requerido)

**Retorna:** Product o ZishaProduct

**Requiere autenticación:** No

**Nota:** Sobrescrita en zisha-backend

**Ejemplo:**
```graphql
query GetProduct($id: Int!) {
  getProduct(id: $id) {
    id
    name
    description
    picture
    galleryPictures
    productCharacteristics {
      id
      name
    }
    cmb
    pax
  }
}
```

#### getProductCharacteristics

Obtener características de un producto.

**Argumentos:**
- `filters`: FILTERS_INPUT (opcional)

**Retorna:** [ProductCharacteristic]

**Requiere autenticación:** No

**Ejemplo:**
```graphql
query GetProductCharacteristics {
  getProductCharacteristics {
    id
    name
    description
    enabled
    product {
      id
      name
    }
  }
}
```

#### getProductBundles

Obtener lista de bundles de productos.

**Argumentos:**
- `filters`: FILTERS_INPUT (opcional)

**Retorna:** [ProductBundle]

**Requiere autenticación:** No

**Ejemplo:**
```graphql
query GetProductBundles {
  getProductBundles {
    id
    name
    description
    enabled
    productBundleItems {
      id
      product {
        id
        name
      }
      quantity
    }
  }
}
```

#### getProductBundle

Obtener un bundle específico.

**Argumentos:**
- `id`: Int! (requerido)

**Retorna:** ProductBundle

**Requiere autenticación:** No

**Ejemplo:**
```graphql
query GetProductBundle($id: Int!) {
  getProductBundle(id: $id) {
    id
    name
    picture
    productBundleItems {
      product {
        id
        name
        sku
      }
      quantity
    }
  }
}
```

#### checkProductAvailability

Verificar disponibilidad de un producto.

**Argumentos:**
- `productId`: Int! (requerido)
- `quantity`: Float! (requerido)

**Retorna:** Boolean

**Requiere autenticación:** No

**Ejemplo:**
```graphql
query CheckProductAvailability($productId: Int!, $quantity: Float!) {
  checkProductAvailability(productId: $productId, quantity: $quantity)
}
```

### Gestión de Empresas

#### getCompanyCategories

Obtener lista de categorías de empresa.

**Argumentos:**
- `filters`: FILTERS_INPUT (opcional)

**Retorna:** [CompanyCategory]

**Requiere autenticación:** Sí

**Ejemplo:**
```graphql
query GetCompanyCategories {
  getCompanyCategories {
    id
    name
    description
    enabled
  }
}
```

#### getCompanyCategory

Obtener una categoría de empresa específica.

**Argumentos:**
- `id`: Int! (requerido)

**Retorna:** CompanyCategory

**Requiere autenticación:** Sí

**Ejemplo:**
```graphql
query GetCompanyCategory($id: Int!) {
  getCompanyCategory(id: $id) {
    id
    name
    companies {
      id
      tradeName
    }
  }
}
```

#### getCompanies

Obtener lista de empresas.

**Argumentos:**
- `filters`: FILTERS_INPUT (opcional)

**Retorna:** [Company]

**Requiere autenticación:** Sí

**Ejemplo:**
```graphql
query GetCompanies($filters: FILTERS_INPUT) {
  getCompanies(filters: $filters) {
    id
    tradeName
    corporateName
    email
    address
    city
    enabled
  }
}
```

#### getCompany

Obtener una empresa específica.

**Argumentos:**
- `id`: Int! (requerido)

**Retorna:** Company

**Requiere autenticación:** Sí

**Ejemplo:**
```graphql
query GetCompany($id: Int!) {
  getCompany(id: $id) {
    id
    tradeName
    legalName
    cuilCuit
    email
    address
    zipCode
    city
    state
    country
    clients {
      id
      name
      email
    }
  }
}
```

### Gestión de Clientes

#### getClientCategories

Obtener lista de categorías de cliente.

**Argumentos:**
- `filters`: FILTERS_INPUT (opcional)

**Retorna:** [ClientCategory]

**Requiere autenticación:** Sí

**Ejemplo:**
```graphql
query GetClientCategories {
  getClientCategories {
    id
    name
    rgbCode
    enabled
  }
}
```

#### getClientCategory

Obtener una categoría de cliente específica.

**Argumentos:**
- `id`: Int! (requerido)

**Retorna:** ClientCategory

**Requiere autenticación:** Sí

**Ejemplo:**
```graphql
query GetClientCategory($id: Int!) {
  getClientCategory(id: $id) {
    id
    name
    description
  }
}
```

#### getClient

Obtener un cliente específico.

**Argumentos:**
- `id`: Int! (requerido)

**Retorna:** Client

**Requiere autenticación:** Sí

**Ejemplo:**
```graphql
query GetClient($id: Int!) {
  getClient(id: $id) {
    id
    name
    lastname
    email
    contactNumber
    company {
      id
      tradeName
    }
    clientCategory {
      id
      name
    }
  }
}
```

#### getClients

Obtener lista de clientes.

**Argumentos:**
- `filters`: FILTERS_INPUT (opcional)

**Retorna:** [Client]

**Requiere autenticación:** Sí

**Ejemplo:**
```graphql
query GetClients($filters: FILTERS_INPUT) {
  getClients(filters: $filters) {
    id
    name
    email
    company {
      id
      tradeName
    }
    enabled
  }
}
```

### Gestión de Precios

#### getPriceLists

Obtener lista de listas de precios.

**Argumentos:**
- `filters`: FILTERS_INPUT (opcional)

**Retorna:** [PriceList]

**Requiere autenticación:** Sí (admin)

**Ejemplo:**
```graphql
query GetPriceLists {
  getPriceLists {
    id
    name
    description
    startDate
    endDate
    enabled
  }
}
```

#### getPriceList

Obtener una lista de precios específica.

**Argumentos:**
- `id`: Int! (requerido)

**Retorna:** PriceList

**Requiere autenticación:** Sí (admin)

**Ejemplo:**
```graphql
query GetPriceList($id: Int!) {
  getPriceList(id: $id) {
    id
    name
    startDate
    endDate
    priceListItems {
      id
      product {
        id
        name
      }
      price {
        value
      }
    }
  }
}
```

### Gestión de Stock

#### getStocks

Obtener lista de stocks.

**Argumentos:**
- `filters`: FILTERS_INPUT (opcional)

**Retorna:** [Stock]

**Requiere autenticación:** Sí

**Ejemplo:**
```graphql
query GetStocks {
  getStocks {
    id
    value
    product {
      id
      name
    }
    stockConditions {
      name
      value
      type {
        id
        name
      }
    }
  }
}
```

#### getStock

Obtener un stock específico.

**Argumentos:**
- `id`: Int! (requerido)

**Retorna:** Stock

**Requiere autenticación:** Sí

**Ejemplo:**
```graphql
query GetStock($id: Int!) {
  getStock(id: $id) {
    id
    value
    product {
      id
      name
    }
    stockConditions {
      name
      value
    }
  }
}
```

### Gestión de Devoluciones de Stock

#### getReturnStockConditionsConfig

Obtener la configuración de condiciones de stock para devoluciones con daños. Retorna los IDs de condiciones de stock válidas como origen y la condición destino para items rotos.

**Argumentos:** Ninguno

**Retorna:** ReturnStockConditionsConfig

**Requiere autenticación:** Sí

**Ejemplo:**
```graphql
query GetReturnStockConditionsConfig {
  getReturnStockConditionsConfig {
    sourceConditionTypeIds
    sourceConditionTypes {
      id
      name
      description
    }
    brokenConditionTypeId
    brokenConditionType {
      id
      name
      description
    }
  }
}
```

### Gestión de Órdenes

#### getOrders

Obtener lista de órdenes.

**Argumentos:**
- `filters`: FILTERS_INPUT (opcional)

**Retorna:** [ZishaOrder]

**Requiere autenticación:** Sí

**Nota:** Sobrescrita en zisha-backend para retornar ZishaOrder con orderLines que incluyen ZishaProduct (campos `cmb` y `pax`)

**Ejemplo:**
```graphql
query GetOrders($filters: FILTERS_INPUT) {
  getOrders(filters: $filters) {
    id
    status
    totalPrice
    startDate
    endDate
    user {
      id
      email
    }
    orderLines {
      id
      productName
      quantity
      unitPrice
      product {
        id
        name
        cmb
        pax
      }
    }
  }
}
```

#### getOrdersForPayments

Obtener órdenes que pueden recibir pagos.

**Argumentos:**
- `filters`: FILTERS_INPUT (opcional)

**Retorna:** [ZishaOrder]

**Requiere autenticación:** Sí

**Nota:** Sobrescrita en zisha-backend para retornar ZishaOrder con orderLines que incluyen ZishaProduct (campos `cmb` y `pax`)

**Ejemplo:**
```graphql
query GetOrdersForPayments {
  getOrdersForPayments {
    id
    totalPrice
    paymentsStatus
    user {
      id
      email
    }
    orderLines {
      id
      product {
        id
        name
        cmb
        pax
      }
    }
  }
}
```

#### getOrder

Obtener una orden específica.

**Argumentos:**
- `id`: Int! (requerido)

**Retorna:** ZishaGetOrderResponse (Union: ZishaOrderResponse | BaseError)

**Requiere autenticación:** Sí

**Nota:** Sobrescrita en zisha-backend. Retorna un union type donde `ZishaOrderResponse` contiene los campos `order` (ZishaOrder), `errors` y `stockErrors`. Las orderLines dentro de la orden incluyen ZishaProduct con campos `cmb` y `pax`.

**Ejemplo:**
```graphql
query GetOrder($id: Int!) {
  getOrder(id: $id) {
    ... on ZishaOrderResponse {
      order {
        id
        status
        totalPrice
        orderLines {
          id
          productName
          quantity
          unitPrice
          totalOrderLinePrice
          product {
            id
            name
            cmb
            pax
          }
        }
        payments {
          id
          amount
          createdAt
        }
        event {
          name
          city
          shippingCost
        }
      }
      stockErrors {
        detail
        message
        status
      }
    }

    ... on BaseError {
      errors {
        detail
        message
        status
      }
    }
  }
}
```

### Gestión de Eventos

#### getEvents

Obtener lista de eventos.

**Argumentos:**
- `filters`: FILTERS_INPUT (opcional)

**Retorna:** [Event]

**Requiere autenticación:** Sí

**Ejemplo:**
```graphql
query GetEvents {
  getEvents {
    id
    name
    city
    deliveryDatetime
    returnDatetime
    shippingCost
    order {
      id
      status
    }
  }
}
```

#### getEvent

Obtener un evento específico.

**Argumentos:**
- `id`: Int! (requerido)

**Retorna:** Event

**Requiere autenticación:** Sí

**Ejemplo:**
```graphql
query GetEvent($id: Int!) {
  getEvent(id: $id) {
    id
    name
    description
    city
    deliveryMethod
    deliveryDatetime
    returnDatetime
    shippingCost
    orderNotes
    orderLineObservations {
      orderLineId
      productId
      productName
      comments
      checkStatus
    }
    order {
      id
      status
    }
  }
}
```

### Gestión de Pagos

#### getPayment

Obtener un pago específico.

**Argumentos:**
- `id`: Int! (requerido)

**Retorna:** Payment

**Requiere autenticación:** Sí

**Ejemplo:**
```graphql
query GetPayment($id: Int!) {
  getPayment(id: $id) {
    id
    amount
    paymentMethod
    notes
    attachment
    createdAt
  }
}
```

#### getPaymentMethods

Obtener lista de métodos de pago disponibles.

**Argumentos:**
- `filters`: FILTERS_INPUT (opcional)

**Retorna:** [PaymentMethod]

**Requiere autenticación:** No

**Ejemplo:**
```graphql
query GetPaymentMethods {
  getPaymentMethods {
    id
    name
    description
    enabled
  }
}
```

### Gestión de Archivos

#### getPriceListItemsTemplate

Obtener plantilla de archivo para importar items de lista de precios.

**Argumentos:** Ninguno

**Retorna:** String (URL de descarga)

**Requiere autenticación:** Sí (admin)

**Ejemplo:**
```graphql
query GetPriceListItemsTemplate {
  getPriceListItemsTemplate
}
```

### Gestión de Contraseñas (Zisha)

#### validateResetPasswordToken

Validar un token de reset de contraseña. **[ZISHA]**

**Argumentos:**
- `token`: String! (requerido)

**Retorna:** Boolean

**Requiere autenticación:** No

**Ejemplo:**
```graphql
query ValidateResetPasswordToken($token: String!) {
  validateResetPasswordToken(token: $token)
}
```

---

## Mutations

### Gestión de Sesiones

#### login

Login de usuario regular.

**Argumentos:**
- `credentials`: AUTH_PROVIDER_CREDENTIALS! (requerido)

**Retorna:** Session | BaseError

**Requiere autenticación:** No

**Ejemplo:**
```graphql
mutation Login($credentials: AUTH_PROVIDER_CREDENTIALS!) {
  login(credentials: $credentials) {
    session {
      token
      updatedAt
      user {
        id
        email
        role
      }
    }
    errors {
      message
      status
    }
  }
}
```

Variables:
```json
{
  "credentials": {
    "email": "user@example.com",
    "password": "password123"
  }
}
```

#### loginAdminUser

Login de administrador.

**Argumentos:**
- `credentials`: AUTH_PROVIDER_CREDENTIALS! (requerido)

**Retorna:** Session | BaseError

**Requiere autenticación:** No

**Ejemplo:**
```graphql
mutation LoginAdmin($credentials: AUTH_PROVIDER_CREDENTIALS!) {
  loginAdminUser(credentials: $credentials) {
    session {
      token
      user {
        id
        email
        role
      }
    }
    errors {
      message
      status
    }
  }
}
```

### Gestión de Usuarios

#### createUser

Crear un usuario regular.

**Argumentos:**
- `userData`: AUTH_PROVIDER_CREDENTIALS_USER_CREATE! (requerido)

**Retorna:** User | BaseError

**Requiere autenticación:** Sí (admin)

**Nota:** Sobrescrita en zisha-backend

**Ejemplo:**
```graphql
mutation CreateUser($userData: AUTH_PROVIDER_CREDENTIALS_USER_CREATE!) {
  createUser(userData: $userData) {
    id
    email
    role
    errors {
      message
      status
    }
  }
}
```

Variables:
```json
{
  "userData": {
    "email": "newuser@example.com",
    "password": "securepass123",
    "role": "user"
  }
}
```

#### updateUserProfile

Actualizar perfil de usuario regular.

**Argumentos:**
- `id`: Int! (requerido)
- `userData`: AUTH_PROVIDER_CREDENTIALS_USER_CREATE! (requerido)

**Retorna:** User | BaseError

**Requiere autenticación:** Sí (user o admin)

**Ejemplo:**
```graphql
mutation UpdateUserProfile($id: Int!, $userData: AUTH_PROVIDER_CREDENTIALS_USER_CREATE!) {
  updateUserProfile(id: $id, userData: $userData) {
    id
    email
    role
    errors {
      message
    }
  }
}
```

#### createAdminUser

Crear un administrador.

**Argumentos:**
- `adminData`: AUTH_PROVIDER_CREDENTIALS_ADMIN_CREATE! (requerido)
- `name`: String (opcional)
- `lastname`: String (opcional)

**Retorna:** AdminUser | BaseError

**Requiere autenticación:** Sí (super_admin)

**Ejemplo:**
```graphql
mutation CreateAdminUser(
  $adminData: AUTH_PROVIDER_CREDENTIALS_ADMIN_CREATE!
  $name: String
  $lastname: String
) {
  createAdminUser(
    adminData: $adminData
    name: $name
    lastname: $lastname
  ) {
    id
    email
    name
    role
    errors {
      message
    }
  }
}
```

#### updateAdminProfile

Actualizar perfil de administrador.

**Argumentos:**
- `id`: Int! (requerido)
- `name`: String (opcional)
- `lastname`: String (opcional)
- `email`: String (opcional)
- `password`: String (opcional)

**Retorna:** AdminUser | BaseError

**Requiere autenticación:** Sí (admin)

**Ejemplo:**
```graphql
mutation UpdateAdminProfile(
  $id: Int!
  $name: String
  $lastname: String
) {
  updateAdminProfile(id: $id, name: $name, lastname: $lastname) {
    id
    email
    name
    errors {
      message
    }
  }
}
```

#### deleteAdminProfile

Eliminar un administrador.

**Argumentos:**
- `id`: Int! (requerido)

**Retorna:** DeleteRecordResponse | BaseError

**Requiere autenticación:** Sí (super_admin)

**Ejemplo:**
```graphql
mutation DeleteAdminProfile($id: Int!) {
  deleteAdminProfile(id: $id) {
    success
    message
    errors {
      message
    }
  }
}
```

#### userSignUp

Registro de usuario (sin autenticación requerida).

**Argumentos:**
- `userData`: AUTH_PROVIDER_CREDENTIALS! (requerido)

**Retorna:** User | BaseError

**Requiere autenticación:** No

**Ejemplo:**
```graphql
mutation UserSignUp($userData: AUTH_PROVIDER_CREDENTIALS!) {
  userSignUp(userData: $userData) {
    id
    email
    role
    errors {
      message
    }
  }
}
```

#### changeUserPassword

Cambiar contraseña de usuario.

**Argumentos:**
- `id`: Int! (requerido)
- `currentPassword`: String! (requerido)
- `newPassword`: String! (requerido)

**Retorna:** User | BaseError

**Requiere autenticación:** Sí

**Ejemplo:**
```graphql
mutation ChangeUserPassword(
  $id: Int!
  $currentPassword: String!
  $newPassword: String!
) {
  changeUserPassword(
    id: $id
    currentPassword: $currentPassword
    newPassword: $newPassword
  ) {
    id
    errors {
      message
      detail
    }
  }
}
```

### Gestión de Productos

#### createProduct

Crear un producto.

**Argumentos:**
- `productData`: PRODUCT_DATA! (requerido)

**Retorna:** Product | BaseError

**Requiere autenticación:** Sí (admin)

**Nota:** Sobrescrita en zisha-backend para aceptar ZISHA_PRODUCT_DATA

**Ejemplo:**
```graphql
mutation CreateProduct($productData: ZISHA_PRODUCT_DATA!) {
  createProduct(productData: $productData) {
    id
    name
    sku
    cmb
    pax
    errors {
      message
      status
    }
  }
}
```

Variables:
```json
{
  "productData": {
    "name": "Nuevo Producto",
    "sku": "SKU-001",
    "description": "Descripción del producto",
    "productCategoryId": 1,
    "enabled": true,
    "cmb": 1.5,
    "pax": 2
  }
}
```

#### updateProduct

Actualizar un producto.

**Argumentos:**
- `id`: Int! (requerido)
- `productData`: ZISHA_PRODUCT_DATA! (requerido)

**Retorna:** Product | BaseError

**Requiere autenticación:** Sí (admin)

**Nota:** Sobrescrita en zisha-backend

**Ejemplo:**
```graphql
mutation UpdateProduct($id: Int!, $productData: ZISHA_PRODUCT_DATA!) {
  updateProduct(id: $id, productData: $productData) {
    id
    name
    cmb
    pax
    errors {
      message
    }
  }
}
```

#### deleteProduct

Eliminar un producto.

**Argumentos:**
- `id`: Int! (requerido)

**Retorna:** DeleteRecordResponse | BaseError

**Requiere autenticación:** Sí (admin)

**Ejemplo:**
```graphql
mutation DeleteProduct($id: Int!) {
  deleteProduct(id: $id) {
    success
    message
    errors {
      message
    }
  }
}
```

#### updateProductOrder

Actualizar orden de visualización de productos.

**Argumentos:**
- `id`: Int! (requerido)
- `order`: Int! (requerido)

**Retorna:** Product | BaseError

**Requiere autenticación:** Sí (admin)

**Ejemplo:**
```graphql
mutation UpdateProductOrder($id: Int!, $order: Int!) {
  updateProductOrder(id: $id, order: $order) {
    id
    order
    errors {
      message
    }
  }
}
```

### Gestión de Categorías de Producto

#### createProductCategory

Crear una categoría de producto.

**Argumentos:**
- `categoryData`: PRODUCT_CATEGORY_DATA! (requerido)

**Retorna:** ProductCategory | BaseError

**Requiere autenticación:** Sí (admin)

**Ejemplo:**
```graphql
mutation CreateProductCategory($categoryData: PRODUCT_CATEGORY_DATA!) {
  createProductCategory(categoryData: $categoryData) {
    id
    name
    enabled
    errors {
      message
    }
  }
}
```

#### updateProductCategory

Actualizar una categoría de producto.

**Argumentos:**
- `id`: Int! (requerido)
- `categoryData`: PRODUCT_CATEGORY_DATA! (requerido)

**Retorna:** ProductCategory | BaseError

**Requiere autenticación:** Sí (admin)

**Ejemplo:**
```graphql
mutation UpdateProductCategory($id: Int!, $categoryData: PRODUCT_CATEGORY_DATA!) {
  updateProductCategory(id: $id, categoryData: $categoryData) {
    id
    name
    errors {
      message
    }
  }
}
```

#### deleteProductCategory

Eliminar una categoría de producto.

**Argumentos:**
- `id`: Int! (requerido)

**Retorna:** DeleteRecordResponse | BaseError

**Requiere autenticación:** Sí (admin)

**Ejemplo:**
```graphql
mutation DeleteProductCategory($id: Int!) {
  deleteProductCategory(id: $id) {
    success
    errors {
      message
    }
  }
}
```

### Gestión de Características de Producto

#### createProductCharacteristic

Crear una característica de producto.

**Argumentos:**
- `productId`: Int! (requerido)
- `name`: String! (requerido)
- `description`: String (opcional)
- `enabled`: Boolean! (requerido)

**Retorna:** ProductCharacteristic | BaseError

**Requiere autenticación:** Sí (admin)

**Ejemplo:**
```graphql
mutation CreateProductCharacteristic(
  $productId: Int!
  $name: String!
  $enabled: Boolean!
) {
  createProductCharacteristic(
    productId: $productId
    name: $name
    enabled: $enabled
  ) {
    id
    name
    errors {
      message
    }
  }
}
```

#### updateProductCharacteristic

Actualizar una característica de producto.

**Argumentos:**
- `id`: Int! (requerido)
- `name`: String (opcional)
- `description`: String (opcional)
- `enabled`: Boolean (opcional)

**Retorna:** ProductCharacteristic | BaseError

**Requiere autenticación:** Sí (admin)

**Ejemplo:**
```graphql
mutation UpdateProductCharacteristic(
  $id: Int!
  $name: String
) {
  updateProductCharacteristic(id: $id, name: $name) {
    id
    name
    errors {
      message
    }
  }
}
```

#### deleteProductCharacteristic

Eliminar una característica de producto.

**Argumentos:**
- `id`: Int! (requerido)

**Retorna:** DeleteRecordResponse | BaseError

**Requiere autenticación:** Sí (admin)

**Ejemplo:**
```graphql
mutation DeleteProductCharacteristic($id: Int!) {
  deleteProductCharacteristic(id: $id) {
    success
    errors {
      message
    }
  }
}
```

### Gestión de Bundles de Producto

#### createProductBundle

Crear un bundle de productos.

**Argumentos:**
- `name`: String! (requerido)
- `description`: String (opcional)
- `enabled`: Boolean! (requerido)
- `picture`: Upload (opcional)
- `productBundleItems`: [PRODUCT_BUNDLE_ITEM_DATA!] (requerido)

**Retorna:** ProductBundle | BaseError

**Requiere autenticación:** Sí (admin)

**Ejemplo:**
```graphql
mutation CreateProductBundle(
  $name: String!
  $enabled: Boolean!
) {
  createProductBundle(
    name: $name
    enabled: $enabled
  ) {
    id
    name
    productBundleItems {
      product {
        id
        name
      }
    }
    errors {
      message
    }
  }
}
```

#### updateProductBundle

Actualizar un bundle de productos.

**Argumentos:**
- `id`: Int! (requerido)
- `name`: String (opcional)
- `description`: String (opcional)
- `enabled`: Boolean (opcional)
- `picture`: Upload (opcional)

**Retorna:** ProductBundle | BaseError

**Requiere autenticación:** Sí (admin)

**Ejemplo:**
```graphql
mutation UpdateProductBundle($id: Int!, $name: String) {
  updateProductBundle(id: $id, name: $name) {
    id
    name
    errors {
      message
    }
  }
}
```

#### deleteProductBundle

Eliminar un bundle de productos.

**Argumentos:**
- `id`: Int! (requerido)

**Retorna:** DeleteRecordResponse | BaseError

**Requiere autenticación:** Sí (admin)

**Ejemplo:**
```graphql
mutation DeleteProductBundle($id: Int!) {
  deleteProductBundle(id: $id) {
    success
    errors {
      message
    }
  }
}
```

#### deleteProductBundleItem

Eliminar un item de un bundle.

**Argumentos:**
- `id`: Int! (requerido)

**Retorna:** DeleteRecordResponse | BaseError

**Requiere autenticación:** Sí (admin)

**Ejemplo:**
```graphql
mutation DeleteProductBundleItem($id: Int!) {
  deleteProductBundleItem(id: $id) {
    success
    errors {
      message
    }
  }
}
```

### Gestión de Empresas

#### createCompany

Crear una empresa.

**Argumentos:**
- `companyData`: COMPANY_DATA! (requerido)

**Retorna:** Company | BaseError

**Requiere autenticación:** Sí (admin)

**Ejemplo:**
```graphql
mutation CreateCompany($companyData: COMPANY_DATA!) {
  createCompany(companyData: $companyData) {
    id
    tradeName
    errors {
      message
    }
  }
}
```

#### updateCompany

Actualizar una empresa.

**Argumentos:**
- `id`: Int! (requerido)
- `companyData`: COMPANY_DATA! (requerido)

**Retorna:** Company | BaseError

**Requiere autenticación:** Sí (admin)

**Ejemplo:**
```graphql
mutation UpdateCompany($id: Int!, $companyData: COMPANY_DATA!) {
  updateCompany(id: $id, companyData: $companyData) {
    id
    tradeName
    errors {
      message
    }
  }
}
```

#### deleteCompany

Eliminar una empresa.

**Argumentos:**
- `id`: Int! (requerido)

**Retorna:** DeleteRecordResponse | BaseError

**Requiere autenticación:** Sí (admin)

**Ejemplo:**
```graphql
mutation DeleteCompany($id: Int!) {
  deleteCompany(id: $id) {
    success
    errors {
      message
    }
  }
}
```

### Gestión de Categorías de Empresa

#### createCompanyCategory

Crear una categoría de empresa.

**Argumentos:**
- `name`: String! (requerido)
- `description`: String (opcional)
- `rgbCode`: String (opcional)
- `enabled`: Boolean! (requerido)

**Retorna:** CompanyCategory | BaseError

**Requiere autenticación:** Sí (admin)

**Ejemplo:**
```graphql
mutation CreateCompanyCategory(
  $name: String!
  $enabled: Boolean!
) {
  createCompanyCategory(name: $name, enabled: $enabled) {
    id
    name
    errors {
      message
    }
  }
}
```

#### updateCompanyCategory

Actualizar una categoría de empresa.

**Argumentos:**
- `id`: Int! (requerido)
- `name`: String (opcional)
- `description`: String (opcional)
- `rgbCode`: String (opcional)
- `enabled`: Boolean (opcional)

**Retorna:** CompanyCategory | BaseError

**Requiere autenticación:** Sí (admin)

**Ejemplo:**
```graphql
mutation UpdateCompanyCategory(
  $id: Int!
  $name: String
) {
  updateCompanyCategory(id: $id, name: $name) {
    id
    name
    errors {
      message
    }
  }
}
```

#### deleteCompanyCategory

Eliminar una categoría de empresa.

**Argumentos:**
- `id`: Int! (requerido)

**Retorna:** DeleteRecordResponse | BaseError

**Requiere autenticación:** Sí (admin)

**Ejemplo:**
```graphql
mutation DeleteCompanyCategory($id: Int!) {
  deleteCompanyCategory(id: $id) {
    success
    errors {
      message
    }
  }
}
```

### Gestión de Clientes

#### createClient

Crear un cliente.

**Argumentos:**
- `clientData`: CLIENT_DATA! (requerido)

**Retorna:** Client | BaseError

**Requiere autenticación:** Sí (admin)

**Ejemplo:**
```graphql
mutation CreateClient($clientData: CLIENT_DATA!) {
  createClient(clientData: $clientData) {
    id
    name
    email
    errors {
      message
    }
  }
}
```

#### updateClient

Actualizar un cliente.

**Argumentos:**
- `id`: Int! (requerido)
- `clientData`: CLIENT_DATA! (requerido)

**Retorna:** Client | BaseError

**Requiere autenticación:** Sí (admin)

**Ejemplo:**
```graphql
mutation UpdateClient($id: Int!, $clientData: CLIENT_DATA!) {
  updateClient(id: $id, clientData: $clientData) {
    id
    name
    errors {
      message
    }
  }
}
```

#### deleteClient

Eliminar un cliente.

**Argumentos:**
- `id`: Int! (requerido)

**Retorna:** DeleteRecordResponse | BaseError

**Requiere autenticación:** Sí (admin)

**Ejemplo:**
```graphql
mutation DeleteClient($id: Int!) {
  deleteClient(id: $id) {
    success
    errors {
      message
    }
  }
}
```

#### createClientSignUp

Registro de cliente (sin autenticación).

**Argumentos:**
- `email`: String! (requerido)
- `password`: String! (requerido)
- `name`: String (opcional)
- `companyId`: Int (opcional)

**Retorna:** Client | BaseError

**Requiere autenticación:** No

**Ejemplo:**
```graphql
mutation CreateClientSignUp(
  $email: String!
  $password: String!
  $name: String
) {
  createClientSignUp(email: $email, password: $password, name: $name) {
    id
    email
    errors {
      message
    }
  }
}
```

### Gestión de Categorías de Cliente

#### createClientCategory

Crear una categoría de cliente.

**Argumentos:**
- `name`: String! (requerido)
- `description`: String (opcional)
- `rgbCode`: String (opcional)
- `enabled`: Boolean! (requerido)

**Retorna:** ClientCategory | BaseError

**Requiere autenticación:** Sí (admin)

**Ejemplo:**
```graphql
mutation CreateClientCategory(
  $name: String!
  $enabled: Boolean!
) {
  createClientCategory(name: $name, enabled: $enabled) {
    id
    name
    errors {
      message
    }
  }
}
```

#### updateClientCategory

Actualizar una categoría de cliente.

**Argumentos:**
- `id`: Int! (requerido)
- `name`: String (opcional)
- `description`: String (opcional)
- `rgbCode`: String (opcional)
- `enabled`: Boolean (opcional)

**Retorna:** ClientCategory | BaseError

**Requiere autenticación:** Sí (admin)

**Ejemplo:**
```graphql
mutation UpdateClientCategory(
  $id: Int!
  $name: String
) {
  updateClientCategory(id: $id, name: $name) {
    id
    errors {
      message
    }
  }
}
```

#### deleteClientCategory

Eliminar una categoría de cliente.

**Argumentos:**
- `id`: Int! (requerido)

**Retorna:** DeleteRecordResponse | BaseError

**Requiere autenticación:** Sí (admin)

**Ejemplo:**
```graphql
mutation DeleteClientCategory($id: Int!) {
  deleteClientCategory(id: $id) {
    success
    errors {
      message
    }
  }
}
```

### Gestión de Precios

#### createPriceList

Crear una lista de precios.

**Argumentos:**
- `name`: String! (requerido)
- `description`: String (opcional)
- `startDate`: DateTime! (requerido)
- `endDate`: DateTime! (requerido)
- `enabled`: Boolean! (requerido)
- `priceListItems`: [PRICE_LIST_ITEM_DATA!] (requerido)

**Retorna:** PriceList | BaseError

**Requiere autenticación:** Sí (admin)

**Ejemplo:**
```graphql
mutation CreatePriceList(
  $name: String!
  $startDate: DateTime!
  $endDate: DateTime!
) {
  createPriceList(
    name: $name
    startDate: $startDate
    endDate: $endDate
    enabled: true
  ) {
    id
    name
    errors {
      message
    }
  }
}
```

#### updatePriceList

Actualizar una lista de precios.

**Argumentos:**
- `id`: Int! (requerido)
- `name`: String (opcional)
- `description`: String (opcional)
- `startDate`: DateTime (opcional)
- `endDate`: DateTime (opcional)
- `enabled`: Boolean (opcional)
- `priceListItems`: [PRICE_LIST_ITEM_DATA!] (opcional)

**Retorna:** PriceList | BaseError

**Requiere autenticación:** Sí (admin)

**Ejemplo:**
```graphql
mutation UpdatePriceList($id: Int!, $name: String) {
  updatePriceList(id: $id, name: $name) {
    id
    name
    errors {
      message
    }
  }
}
```

#### deletePriceList

Eliminar una lista de precios.

**Argumentos:**
- `id`: Int! (requerido)

**Retorna:** DeleteRecordResponse | BaseError

**Requiere autenticación:** Sí (admin)

**Ejemplo:**
```graphql
mutation DeletePriceList($id: Int!) {
  deletePriceList(id: $id) {
    success
    errors {
      message
    }
  }
}
```

### Gestión de Stock

#### createStock

Crear un registro de stock.

**Argumentos:**
- `stockData`: STOCK_CREATE_DATA! (requerido)

**Retorna:** Stock | BaseError

**Requiere autenticación:** Sí (admin)

**Ejemplo:**
```graphql
mutation CreateStock($stockData: STOCK_CREATE_DATA!) {
  createStock(stockData: $stockData) {
    id
    value
    errors {
      message
    }
  }
}
```

#### updateStock

Actualizar un registro de stock.

**Argumentos:**
- `id`: Int! (requerido)
- `stockData`: STOCK_UPDATE_DATA! (requerido)

**Retorna:** Stock | BaseError

**Requiere autenticación:** Sí (admin)

**Ejemplo:**
```graphql
mutation UpdateStock($id: Int!, $stockData: STOCK_UPDATE_DATA!) {
  updateStock(id: $id, stockData: $stockData) {
    id
    value
    errors {
      message
    }
  }
}
```

### Gestión de Órdenes

#### createOrder

Crear una orden.

**Argumentos:**
- `orderData`: ORDER_DATA! (requerido)

**Retorna:** ZishaCreateOrderResponse (Union: ZishaOrderResponse | BaseError)

**Requiere autenticación:** Sí

**Nota:** Sobrescrita en zisha-backend. Retorna un union type donde `ZishaOrderResponse` contiene `order` (ZishaOrder), `errors` y `stockErrors`. Las orderLines incluyen ZishaProduct con campos `cmb` y `pax`.

**Ejemplo:**
```graphql
mutation CreateOrder($orderData: ORDER_DATA!) {
  createOrder(orderData: $orderData) {
    ... on ZishaOrderResponse {
      order {
        id
        status
        totalPrice
        orderLines {
          id
          quantity
          unitPrice
          product {
            id
            name
            cmb
            pax
          }
        }
      }
      stockErrors {
        detail
        message
        status
      }
    }

    ... on BaseError {
      errors {
        detail
        message
        status
      }
    }
  }
}
```

#### updateOrder

Actualizar una orden.

**Argumentos:**
- `id`: Int! (requerido)
- `orderData`: ORDER_DATA! (requerido)

**Retorna:** ZishaUpdateOrderResponse (Union: ZishaOrderResponse | BaseError)

**Requiere autenticación:** Sí

**Nota:** Sobrescrita en zisha-backend. Retorna un union type donde `ZishaOrderResponse` contiene `order` (ZishaOrder), `errors` y `stockErrors`. Las orderLines incluyen ZishaProduct con campos `cmb` y `pax`.

**Ejemplo:**
```graphql
mutation UpdateOrder($id: Int!, $orderData: ORDER_DATA!) {
  updateOrder(id: $id, orderData: $orderData) {
    ... on ZishaOrderResponse {
      order {
        id
        status
        totalPrice
        orderLines {
          id
          quantity
          product {
            id
            name
            cmb
            pax
          }
        }
      }
      stockErrors {
        detail
        message
        status
      }
    }

    ... on BaseError {
      errors {
        detail
        message
        status
      }
    }
  }
}
```

#### updateOrderIva

Actualizar configuración de IVA en una orden.

**Argumentos:**
- `id`: Int! (requerido)
- `calculateIva`: Boolean! (requerido)

**Retorna:** ZishaUpdateOrderResponse (Union: ZishaOrderResponse | BaseError)

**Requiere autenticación:** Sí (admin)

**Nota:** Sobrescrita en zisha-backend. Retorna un union type donde `ZishaOrderResponse` contiene `order` (ZishaOrder), `errors` y `stockErrors`.

**Ejemplo:**
```graphql
mutation UpdateOrderIva($id: Int!, $calculateIva: Boolean!) {
  updateOrderIva(id: $id, calculateIva: $calculateIva) {
    ... on ZishaOrderResponse {
      order {
        id
        calculateIva
        orderLines {
          id
          product {
            id
            name
            cmb
            pax
          }
        }
      }
    }

    ... on BaseError {
      errors {
        detail
        message
        status
      }
    }
  }
}
```

#### deleteOrderLine

Eliminar una línea de orden.

**Argumentos:**
- `id`: Int! (requerido)

**Retorna:** DeleteRecordResponse | BaseError

**Requiere autenticación:** Sí

**Ejemplo:**
```graphql
mutation DeleteOrderLine($id: Int!) {
  deleteOrderLine(id: $id) {
    success
    errors {
      message
    }
  }
}
```

#### returnOrderWithDamages

Registrar la devolución de una orden con items dañados. Crea un incidente de devolución, ajusta el stock (restando de la condición origen y sumando a la condición de rotos) y cambia el estado de la orden a `returned_missing_or_damaged`.

**Argumentos:**
- `id`: ID! (requerido) - ID de la orden
- `comment`: String (opcional) - Comentario general del incidente
- `damagedItems`: [ORDER_RETURN_DAMAGED_ITEM_INPUT!]! (requerido) - Lista de items dañados

**Retorna:** UpdateOrderResponse (Union: OrderResponse | BaseError)

**Requiere autenticación:** Sí

**Nota:** Usar `getReturnStockConditionsConfig` para obtener los IDs válidos de `sourceStockConditionTypeId`.

**Ejemplo:**
```graphql
mutation ReturnOrderWithDamages(
  $id: ID!
  $comment: String
  $damagedItems: [ORDER_RETURN_DAMAGED_ITEM_INPUT!]!
) {
  returnOrderWithDamages(
    id: $id
    comment: $comment
    damagedItems: $damagedItems
  ) {
    ... on ZishaOrderResponse {
      order {
        id
        status
        orderLines {
          id
          productName
          quantity
          hasDamagedItems
          damagedQuantity
          product {
            id
            name
            cmb
            pax
          }
        }
      }
      errors {
        detail
        message
        status
      }
    }

    ... on BaseError {
      errors {
        detail
        message
        status
      }
    }
  }
}
```

Variables:
```json
{
  "id": "1",
  "comment": "Devolución con daños detectados",
  "damagedItems": [
    {
      "orderLineId": "10",
      "productId": "5",
      "sourceStockConditionTypeId": "1",
      "brokenQuantity": 2.0,
      "comment": "Producto roto durante el transporte"
    }
  ]
}
```

### Gestión de Envíos

#### createShipment

Crear un envío.

**Argumentos:**
- `shipmentData`: SHIPMENT_DATA! (requerido)
- `orderId`: Int! (requerido)

**Retorna:** Shipment | BaseError

**Requiere autenticación:** Sí (admin)

**Ejemplo:**
```graphql
mutation CreateShipment(
  $shipmentData: SHIPMENT_DATA!
  $orderId: Int!
) {
  createShipment(shipmentData: $shipmentData, orderId: $orderId) {
    id
    deliveryMethod {
      name
    }
    errors {
      message
    }
  }
}
```

#### updateShipment

Actualizar un envío.

**Argumentos:**
- `id`: Int! (requerido)
- `shipmentData`: SHIPMENT_DATA! (requerido)

**Retorna:** Shipment | BaseError

**Requiere autenticación:** Sí (admin)

**Ejemplo:**
```graphql
mutation UpdateShipment($id: Int!, $shipmentData: SHIPMENT_DATA!) {
  updateShipment(id: $id, shipmentData: $shipmentData) {
    id
    errors {
      message
    }
  }
}
```

### Gestión de Pagos

#### createPayment

Crear un pago.

**Argumentos:**
- `paymentData`: PAYMENT_DATA! (requerido)

**Retorna:** Payment | BaseError

**Requiere autenticación:** Sí

**Ejemplo:**
```graphql
mutation CreatePayment($paymentData: PAYMENT_DATA!) {
  createPayment(paymentData: $paymentData) {
    id
    amount
    errors {
      message
    }
  }
}
```

#### updatePayment

Actualizar un pago.

**Argumentos:**
- `id`: Int! (requerido)
- `paymentData`: PAYMENT_DATA! (requerido)

**Retorna:** Payment | BaseError

**Requiere autenticación:** Sí

**Ejemplo:**
```graphql
mutation UpdatePayment($id: Int!, $paymentData: PAYMENT_DATA!) {
  updatePayment(id: $id, paymentData: $paymentData) {
    id
    amount
    errors {
      message
    }
  }
}
```

#### deletePayment

Eliminar un pago.

**Argumentos:**
- `id`: Int! (requerido)

**Retorna:** DeleteRecordResponse | BaseError

**Requiere autenticación:** Sí

**Ejemplo:**
```graphql
mutation DeletePayment($id: Int!) {
  deletePayment(id: $id) {
    success
    errors {
      message
    }
  }
}
```

### Gestión de Conductores

#### createDriver

Crear un conductor.

**Argumentos:**
- `names`: String! (requerido)

**Retorna:** Driver | BaseError

**Requiere autenticación:** Sí (admin)

**Ejemplo:**
```graphql
mutation CreateDriver($names: String!) {
  createDriver(names: $names) {
    id
    names
    errors {
      message
    }
  }
}
```

#### createDriverLicense

Crear una licencia de conducir.

**Argumentos:**
- `driverId`: Int! (requerido)
- `number`: String! (requerido)

**Retorna:** DriverLicense | BaseError

**Requiere autenticación:** Sí (admin)

**Ejemplo:**
```graphql
mutation CreateDriverLicense($driverId: Int!, $number: String!) {
  createDriverLicense(driverId: $driverId, number: $number) {
    id
    number
    errors {
      message
    }
  }
}
```

### Gestión de Contraseñas (Zisha)

#### sendResetPasswordToken

Enviar token de reset de contraseña. **[ZISHA]**

**Argumentos:**
- `email`: String! (requerido)

**Retorna:** ResetPasswordResponse | BaseError

**Requiere autenticación:** No

**Ejemplo:**
```graphql
mutation SendResetPasswordToken($email: String!) {
  sendResetPasswordToken(email: $email) {
    success
    message
    errors {
      message
    }
  }
}
```

#### resetPassword

Resetear contraseña con token. **[ZISHA]**

**Argumentos:**
- `token`: String! (requerido)
- `newPassword`: String! (requerido)

**Retorna:** ResetPasswordResponse | BaseError

**Requiere autenticación:** No

**Ejemplo:**
```graphql
mutation ResetPassword($token: String!, $newPassword: String!) {
  resetPassword(token: $token, newPassword: $newPassword) {
    success
    message
    errors {
      message
      detail
    }
  }
}
```

---

## Notas de Implementación

### Autorización

Las operaciones que requieren autenticación usan CanCanCan para verificar permisos basados en roles. Si un usuario no tiene permisos suficientes, la API devolverá:

```json
{
  "errors": [
    {
      "message": "User not authorized to perform this action"
    }
  ]
}
```

### Errores de Validación

Cuando los datos de entrada no cumplen validaciones:

```json
{
  "data": {
    "createProduct": {
      "__typename": "BaseError",
      "errors": [
        {
          "message": "Validation failed",
          "detail": "Name can't be blank",
          "status": "VALIDATION_ERROR"
        }
      ]
    }
  }
}
```

### Paginación

Algunas queries soportan paginación mediante Relay connections. Consultar documentación específica de cada query.

### Rate Limiting

No hay límite de rate explícito documentado. Verificar con el equipo backend.

### Tipos Sobrescritos

- **getProducts**: Retorna ZishaProduct con campos cmb, pax
- **getProductCategories**: Retorna productos extendidos
- **createProduct**: Acepta ZISHA_PRODUCT_DATA
- **updateProduct**: Acepta ZISHA_PRODUCT_DATA
- **createUser**: Implementación personalizada de Zisha
- **getOrders**: Retorna ZishaOrder con orderLines que incluyen ZishaProduct (cmb, pax)
- **getOrdersForPayments**: Retorna ZishaOrder con orderLines que incluyen ZishaProduct (cmb, pax)
- **getOrder**: Retorna ZishaGetOrderResponse (Union: ZishaOrderResponse | BaseError)
- **createOrder**: Retorna ZishaCreateOrderResponse (Union: ZishaOrderResponse | BaseError)
- **updateOrder**: Retorna ZishaUpdateOrderResponse (Union: ZishaOrderResponse | BaseError)
- **updateOrderIva**: Retorna ZishaUpdateOrderResponse (Union: ZishaOrderResponse | BaseError)
- **returnOrderWithDamages**: Registra devolución con daños, ajusta stock y cambia estado a `returned_missing_or_damaged`
- **getReturnStockConditionsConfig**: Configuración de condiciones de stock para devoluciones

### Archivos Upload

Para campos que aceptan `Upload`:
- Se pueden pasar como multipart/form-data
- Máximo tamaño: Verificar configuración del servidor
- Formatos permitidos: Depende del campo específico

---

**Última actualización:** 2026-02-17
**Versión de API:** 1.1
**Versión de tenacity_core:** 0.12.0.11
      "picture": "",
      "products": [
        {
          "id": "1",
          "sku": "sku",
          "code": "code",
          "name": "name",
          "description": "description",
          "brand": "brand",
          "height": 8.1,
          "heightUnit": "cms",
          "width": 8.2,
          "widthUnit": "cms",
          "length": 8.3,
          "lengthUnit": "cms",
          "weight": 8.4,
          "weightUnit": "cms",
          "enabled": false
        },
        {
          "id": "2",
          "sku": "sku",
          "code": "code",
          "name": "name 2",
          "description": "description",
          "brand": "brand",
          "height": 8.1,
          "heightUnit": "cms",
          "width": 8.2,
          "widthUnit": "cms",
          "length": 8.3,
          "lengthUnit": "cms",
          "weight": 8.4,
          "weightUnit": "cms",
          "enabled": true
        }
      ]
    }
  }
}
```

### Actualizar una categoría

Se debe especificar el id de la categoría y enviar la información en los campos:

* name: obligatorio
* description: no obligatorio
* picture: no obligatorio
* enabled: obligatorio
* parentId: obligatorio

> Nota: en parentId especificamos la categoría a la cual pertenece. En este caso es parentId: 1.
> Nota 2: En la última actualización se añadió la posibilidad de que pueda devolver o un ProductCategory o un "BaseError" que son el tipo de respuesta que devuelve cuando el servicio interno encargado de la creación del objeto no recibe correctamente los campos. Por ejemplo, si enviamos un parentId que no corresponde a ninguna categoría.

```
mutation updateProductCategory {
  updateProductCategory(
  input: {
    id: 19,
    productCategoryData: {
      name: "cat actualizada",
      description: "cat actualizadaaaaa",
      picture: "",
      enabled: true,
      parentId: 1
    }
  }
)
  {
    ... on ProductCategory {
      id
      name
      description
      enabled
      picture
      products {
        id
        sku
        code
        name
        description
        brand
        height
        heightUnit
        width
        widthUnit
        length
        lengthUnit
        weight
        weightUnit
        enabled
      }
      parent{
        id
        name
      }
    }
    
    ... on BaseError {
      errors {
        detail
        message
        status
      }
    }
  }
}
```

### Consultar el listado de categorías

A las categorías se le pueden aplicar los filtros (dentro del hash filters):

* orderBy: debe incluir un hash con dos valores, "field" y "direction". Quedando:
`orderBy: { field: "id", direction: "asc"}` Por ahora solo admite:
  * field: "id" || "name"
  * direction: "asc" || "desc"

* enabled: false || true

* parentId: 1 (id de la categoría padre)

> Nota: || significa ó, es decir, hay que colocar un valor u otro. Además, "asc" y "desc" van entre " (comillas), pero enabled (false o true) no y parentId tampoco ya que es un integer.

En el caso de los products también se pueden filtrar por los mismos campos, en este caso parentId no sirve de nada ya que estamos en su categoría padre.

```
query GetProductCategories {
   getProductCategories(filters: { orderBy: { field: "id", direction: "asc"}, enabled: true, parentId: 1}) {
    id
    name
    description
    enabled
    picture
    children {
      id
      name
    }
    parent {
      id
      name
      description
      picture
    }
    products(filters: { orderBy: { field: "id", direction: "asc"}, enabled: true, parentId: 1}) {
      id
      name
    }
  }
}
```


### Obtener el detalle de una categoria de productos
> Nota: Si algún campo es especifico del proyecto donde se implementa la gema, revisar la documentación de dicho proyecto.
> Nota2: Especificar un id existente.

```
query GetProductCategory {
  getProductCategory(id: 3331) {
    ... on ZishaProductCategory {
      id
      name
      description
      enabled
      picture
      children {
        id
        name
      }
      parent {
        id
        name
        description
        picture
      }
      products(filters: {enabled: true}) {
        id
        name
      }
    }
    
    ... on BaseError {
      errors {
        status
        detail
        message
      }
    }
  }
}
```

### Eliminar una categoría de productos

Se debe especificar el ID. Luego de ejecutada la mutation la categoría no se borrará sino que se le cambiará el estado a `deleted: true`. Por ende si hace falta recuperarla será posible mediante el uso de la consola o directamente en la base de datos.

```
mutation DeleteProductCategory {
  deleteProductCategory(input: { id:3 }) {
    ... on Response {
      detail
      message
      status  
    }
    
    ... on BaseError {
      errors {
        detail
        message
        status
      }
    }
  }
}
```

# Product

### Crear un producto

> Nota: en categoryId especificamos la categoría a la cual pertenece. En este caso es categoryId: 6.
> Nota 2: En la última actualización se añadió la posibilidad de que pueda devolver o un Product o un "BaseError" que son el tipo de respuesta que devuelve cuando el servicio interno encargado de la creación del objeto no recibe correctamente los campos. Por ejemplo, si enviamos un categoryId que no corresponde a ninguna categoría.
> Nota 3: `tagId` es opcional. Si se envía, debe existir el Tag.

```
mutation createProduct {
  createProduct(
    input: {
      productData: {
        sku: "sku",
        code: "code",
        name: "name 233",
        description: "description",
        brand: "brand",
        height: 8.1,
        heightUnit: "cms",
        width: 8.2,
        widthUnit: "cms",
        length: 8.3,
        lengthUnit: "cms",
        weight: 8.4,
        weightUnit: "cms",
        radio: 99
        radioUnit: "asd"
        enabled: true,
        adminOnly: false,
        cmb: 10
        categoryId: 2,
        tagId: 1
      }
    }
  ) {
    ... on ZishaProduct {
      id
      sku
      code
      name
      description
      brand
      height
      heightUnit
      width
      widthUnit
      length
      lengthUnit
      weight
      weightUnit
      enabled
      adminOnly
      cmb
      radio
      radioUnit
      productCategory {
        name
      }
      tag {
        id
        name
      }
      tags {
        id
        name
      }
    }

    ... on BaseError {
      errors {
        detail
        message
        status
      }
    }
  }
}

```

### Actualizar un producto

> Nota: en categoryId especificamos la categoría a la cual pertenece. En este caso es categoryId: 1.
> Nota 2: En la última actualización se añadió la posibilidad de que pueda devolver o un Product o un "BaseError" que son el tipo de respuesta que devuelve cuando el servicio interno encargado de la creación del objeto no recibe correctamente los campos. Por ejemplo, si enviamos un categoryId que no corresponde a ninguna categoría.
> Nota 3: `tagId` es opcional. Si se envía en `null`, se quitan los tags del producto.


```
mutation updateProduct {
  updateProduct(input: {
    id: 30,
    productData: {
        sku: "sku2222",
        code: "code",
        name: "name 233",
        description: "description",
        brand: "brand",
        height: 8.1,
        heightUnit: "cms",
        width: 8.2,
        widthUnit: "cms",
        length: 8.3,
        lengthUnit: "cms",
        weight: 8.4,
        weightUnit: "cms",
        radio: 777,
        radioUnit: "3odo",
        enabled: true,
        adminOnly: true,
        categoryId: 1,
        cmb: 4,
        tagId: 2
    }
  }) {
    ... on ZishaProduct {
      sku
      code
      name
      description
      brand
      height
      heightUnit
      width
      widthUnit
      length
      lengthUnit
      weight
      weightUnit
      radio
      radioUnit
      enabled
      adminOnly
      cmb
      productCategory {
        id
        name
      }
      tag {
        id
        name
      }
      tags {
        id
        name
      }
    }
    
    ... on BaseError {
      errors {
        detail
        message
        status
      }
    }
  }
  
}
```

### Consultar el listado de productos

A los productos se le pueden aplicar los filtros (dentro del hash filters):

* orderBy: debe incluir un hash con dos valores, "field" y "direction". Quedando:
`orderBy: { field: "id", direction: "asc"}` Por ahora solo admite:
  * field: "id" || "name"
  * direction: "asc" || "desc"

* enabled: false || true

* parentId: 1 (id de la categoría padre)

> Nota: || significa ó, es decir, hay que colocar un valor u otro. Además, "asc" y "desc" van entre " (comillas), pero enabled (false o true) no y parentId tampoco ya que es un integer.


```
query GetProducts {
  getProducts(filters: { orderBy: { field: "id", direction: "asc"}, enabled: true, parentId: 1}) {
    id
    sku
    code
    name
    description
    brand
    height
    heightUnit
    width
    widthUnit
    length
    lengthUnit
    weight
    weightUnit
    enabled
    adminOnly
    cmb
    tag {
      id
      name
    }
    tags {
      id
      name
    }
    productCategory {
      id
      name
    }
  }
}
```

### Obtener el detalle de un producto
> Nota: Si algún campo es especifico del proyecto donde se implementa la gema, revisar la documentación de dicho proyecto.
> Nota2: Especificar un id existente.

```
query GetProduct {
  getProduct(id: 1) {
    ... on ZishaProduct {
      id
      sku
      code
      name
      description
      brand
      height
      heightUnit
      width
      widthUnit
      length
      lengthUnit
      weight
      weightUnit
      enabled
      adminOnly
      tag {
        id
        name
      }
      tags {
        id
        name
      }
      productCategory {
        id
        name
      }
      stock {
        id
        value
        stockConditions {
          id
          name
          description
          type {
            id
            name
            description
          }
          value
        }
      }
      
    }
    
    ... on BaseError {
      errors { 
        detail
        message
        status
      }
    }
  }
}
```

### Reglas de visibilidad para `adminOnly`

Cuando un producto tiene `adminOnly: true`:

* Un cliente (`normal_user`) no lo ve en:
  * `getProducts`
  * `getProduct` (responde como no encontrado)
  * listados de precios (`priceListItems`)
  * selectores de bundles (`getProductBundles` / `getProductBundle` si el bundle incluye productos `adminOnly`)
  * `checkProductAvailability`
* Un admin/super_admin/manager si lo ve y puede asignarlo a pedidos/eventos.
* Si un admin lo asigna a una order:
  * el cliente lo ve dentro de esa order
  * puede editar cantidad (segun stock) y eliminar la linea
  * si lo elimina, no puede re-agregarlo (solo admin)

### Eliminar un producto

Se debe especificar el ID. Luego de ejecutada la mutation el producto no se borrará sino que se le cambiará el estado a `deleted: true`. Por ende si hace falta recuperarlo será posible mediante el uso de la consola o directamente en la base de datos.

```
mutation DeleteProduct {
  deleteProduct(input: { id:113 }) {
    ... on Response {
      detail
      message
      status  
    }
    
    ... on BaseError {
      errors {
        detail
        message
        status
      }
    }
  }
}
```

# Tags

Las operaciones de tags están disponibles en este backend a través de la integración con `tenacity_core`.

### Obtener tags

```
query getTags {
  getTags {
    id
    name
  }
}
```

### Obtener un tag

```
query getTag {
  getTag(id: 1) {
    ... on Tag {
      id
      name
    }
    ... on BaseError {
      errors {
        detail
        message
        status
      }
    }
  }
}
```

### Crear un tag

```
mutation createTag {
  createTag(input: {
    tagData: {
      name: "Nuevo Tag"
    }
  }) {
    ... on Tag {
      id
      name
    }
    ... on BaseError {
      errors {
        detail
        message
        status
      }
    }
  }
}
```

### Actualizar un tag

```
mutation updateTag {
  updateTag(input: {
    id: 1,
    tagData: {
      name: "Tag actualizado"
    }
  }) {
    ... on Tag {
      id
      name
    }
    ... on BaseError {
      errors {
        detail
        message
        status
      }
    }
  }
}
```

### Eliminar un tag

```
mutation deleteTag {
  deleteTag(input: {
    id: 1
  }) {
    ... on Response {
      detail
      message
      status
    }
    ... on BaseError {
      errors {
        detail
        message
        status
      }
    }
  }
}
```

# Orders (Zisha)

En Zisha, los campos de Product específicos del proyecto (`cmb` y `pax`) también están disponibles cuando consultas el `product` dentro de `orderLines`.

No cambia el nombre de los fields de GraphQL en root. Se mantienen:

* `getOrders`
* `getOrdersForPayments`
* `getOrder`
* `createOrder`
* `updateOrder`
* `updateOrderIva`

### Tipos de respuesta

Las queries `getOrders` y `getOrdersForPayments` retornan directamente `[ZishaOrder]`.

Las queries/mutations `getOrder`, `createOrder`, `updateOrder` y `updateOrderIva` retornan un union type que envuelve la orden en un `ZishaOrderResponse`:

```graphql
type ZishaOrderResponse {
  order: ZishaOrder!
  errors: [BaseError]
  stockErrors: [BaseError]
}
```

Donde `ZishaOrder` extiende `Order` con `orderLines` que retornan `ZishaOrderLine`, y `ZishaOrderLine` extiende `OrderLine` con un `product` que retorna `ZishaProduct` (incluyendo `cmb` y `pax`).

### Consultar orders con `pax` y `cmb` en líneas

```
query GetOrders {
  getOrders {
    id
    orderLines {
      id
      quantity
      product {
        id
        name
        cmb
        pax
      }
    }
  }
}
```

### Detalle de una order con `pax` y `cmb`

```
query GetOrder {
  getOrder(id: 1) {
    ... on ZishaOrderResponse {
      order {
        id
        orderLines {
          id
          product {
            id
            name
            cmb
            pax
          }
        }
      }
    }

    ... on BaseError {
      errors {
        detail
        message
        status
      }
    }
  }
}
```

### Crear una order (respuesta con `cmb` y `pax`)

```
mutation CreateOrder {
  createOrder(input: {
    orderData: {
      paymentMethodId: 1,
      orderType: "standard",
      startDate: "2026-03-01",
      endDate: "2026-03-15",
      orderLines: [
        { productId: 1, quantity: 2, unitPrice: 100.0 }
      ]
    }
  }) {
    ... on ZishaOrderResponse {
      order {
        id
        status
        totalPrice
        orderLines {
          id
          quantity
          unitPrice
          product {
            id
            name
            cmb
            pax
          }
        }
      }
      stockErrors {
        detail
        message
        status
      }
    }

    ... on BaseError {
      errors {
        detail
        message
        status
      }
    }
  }
}
```

### Actualizar una order (respuesta con `cmb` y `pax`)

```
mutation UpdateOrder {
  updateOrder(input: {
    id: 1,
    orderData: {
      paymentMethodId: 1,
      orderType: "standard",
      startDate: "2026-03-01",
      endDate: "2026-03-15",
      orderLines: [
        { productId: 1, quantity: 5, unitPrice: 100.0 }
      ]
    }
  }) {
    ... on ZishaOrderResponse {
      order {
        id
        status
        totalPrice
        orderLines {
          id
          quantity
          product {
            id
            name
            cmb
            pax
          }
        }
      }
      stockErrors {
        detail
        message
        status
      }
    }

    ... on BaseError {
      errors {
        detail
        message
        status
      }
    }
  }
}
```

### Actualizar IVA de una order

```
mutation UpdateOrderIva {
  updateOrderIva(input: {
    id: 1,
    calculateIva: true
  }) {
    ... on ZishaOrderResponse {
      order {
        id
        calculateIva
        orderLines {
          id
          product {
            id
            name
            cmb
            pax
          }
        }
      }
    }

    ... on BaseError {
      errors {
        detail
        message
        status
      }
    }
  }
}
```

# Password

### Enviar email para resetear password

```
mutation sendResetPasswordToken {
  sendResetPasswordToken(input: {
    email: "cristian_user@test.com"
  }) {
    ... on BaseError {
      errors {
        detail
        message
        status
      }
    }
    
    ... on Response {
      detail
      message
      status
    }
  }
}```

### Validar token

```
query validateToken{
  validateResetPasswordToken(token: "8eec1373365847c09be2") {
    ...on BaseError {
      errors {
        detail
        message
        status
      }
    }
    
    ... on Response {
      detail
      message
      status
    }
  }
}
```

### Posibles respuestas

Token Válido

```
{
  "data": {
    "validateResetPasswordToken": {
      "detail": "",
      "message": "",
      "status": "OK"
    }
  }
}
```

Token expirado:

```
{
  "data": {
    "validateResetPasswordToken": {
      "errors": [
        {
          "detail": "",
          "message": "Token expired",
          "status": "token_expired"
        }
      ]
    }
  }
}
```

Token invalido:

```
{
  "data": {
    "validateResetPasswordToken": {
      "errors": [
        {
          "detail": "",
          "message": "Invalid token",
          "status": "error"
        }
      ]
    }
  }
}
```

### Resetear password

```
mutation ResetPassword {
  resetPassword(input: {
    token: "06abd59647d4af728608e69fda02293e2de05fc363c42c02e686e039b87dac594aa95eed727dee6ea0ca2abcbb4e3a1291a1",
    newPassword: "asd123"
  }) {
    ... on Response {
      detail
      message
      status
    }
    
    ... on BaseError {
      errors {
        detail
        message
        status
      }
    }
  }
}
```
