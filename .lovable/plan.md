# Plan MVP — Magic Cat Gift

Tienda virtual de regalos infantiles. Stack: TanStack Start + React + TanStack Query + Tailwind + `pg` directo a PostgreSQL existente. Sin Supabase. Arquitectura estricta Frontend → API REST → Controllers → Services → Repositories → PostgreSQL.

## Supuestos confirmados
- `DATABASE_URL` lo cargas tú como secret antes de implementar.
- Checkout sin pasarela de pago (solo registro de venta).
- Auth básica (registro / login / logout) reutilizando tabla `clientes` con **columna `password_hash` añadida por ti** (única excepción al "no tocar esquema", ya autorizada por ti). No password recovery, ni OAuth, ni roles.
- Carrito asociado a `id_cliente` autenticado (cookie de sesión). Sin flujo anónimo.
- Diseño infantil/cálido por defecto, sin generar direcciones.

## Alcance del MVP

### Pantallas
- `/` Home: logo, hero, productos destacados, accesos rápidos a catálogo y categorías.
- `/login` y `/registro`: formularios públicos.
- `/catalogo`: buscador + filtro por categorías + grid.
- `/producto/:id`: detalle + agregar al carrito (requiere login).
- `/carrito` (protegida): items, cantidades, subtotales, total, eliminar, confirmar compra.
- `/compra-exitosa/:saleId` (protegida): resumen de la venta.
- `/configuracion` (protegida): info de la app + datos del cliente (lectura) + logout.

### API REST (`/api/*`)
Productos / categorías (públicos):
- `GET /api/products` (`?search=&category=`)
- `GET /api/products/featured`
- `GET /api/products/:id`
- `GET /api/categories`

Auth:
- `POST /api/auth/register` → crea `clientes` con `password_hash`
- `POST /api/auth/login` → setea cookie de sesión firmada
- `POST /api/auth/logout`
- `GET /api/auth/me`

Carrito (requiere sesión):
- `GET /api/cart`
- `POST /api/cart/add` `{ productId, quantity }`
- `PUT /api/cart/update` `{ productId, quantity }`
- `DELETE /api/cart/remove/:id`

Ventas (requiere sesión):
- `POST /api/sales` (transacción: valida stock → crea venta → detalle_venta → descuenta stock → vacía carrito)
- `GET /api/sales` (historial del cliente)

Todas las respuestas JSON. Validación con Zod en cada endpoint.

## Arquitectura backend

```
src/server/
  db/pool.server.ts                # Pool singleton + query() + withTransaction()
  domain/
    types.ts                       # Tipos camelCase del dominio
    errors.ts                      # NotFoundError, ValidationError, AuthError, OutOfStockError
  repositories/
    mappers.ts                     # snake_case ↔ camelCase (único lugar)
    products.repository.ts
    categories.repository.ts
    cart.repository.ts
    sales.repository.ts
    clients.repository.ts
  services/
    auth.service.ts                # hash bcrypt, verificación, emisión de sesión
    products.service.ts
    cart.service.ts                # crea carrito si no existe para el cliente
    sales.service.ts               # orquesta transacción de compra
  controllers/
    auth.controller.ts
    products.controller.ts
    cart.controller.ts
    sales.controller.ts
  http/
    session.ts                     # cookie firmada (useSession de @tanstack/react-start/server)
    requireAuth.ts                 # helper para controllers protegidos
    respond.ts                     # JSON helpers + manejo de errores → status codes
```

Rutas API en `src/routes/api/**` que sólo invocan al controller correspondiente. Consultas SIEMPRE parametrizadas (`$1, $2…`). Mappers son el único lugar que conoce nombres de columnas reales.

## Frontend

```
src/lib/api/
  client.ts                        # fetch wrapper (credentials: 'include', JSON, errores tipados)
  products.api.ts
  categories.api.ts
  cart.api.ts
  sales.api.ts
  auth.api.ts

src/components/
  Navbar.tsx  Footer.tsx
  ProductCard.tsx  CategoryPill.tsx  CartItem.tsx
  ProtectedRoute (vía layout _authenticated)
```

Rutas en `src/routes/`:
- `index.tsx`, `catalogo.tsx`, `producto.$id.tsx`, `login.tsx`, `registro.tsx`
- Layout `_authenticated.tsx` (verifica sesión vía `GET /api/auth/me`, redirige a `/login`)
- Bajo `_authenticated/`: `carrito.tsx`, `compra-exitosa.$saleId.tsx`, `configuracion.tsx`

Estado servidor con TanStack Query (queryKeys por recurso). Mutaciones de carrito y ventas invalidan `['cart']` y `['sales']`.

## Auth & sesión
- `bcryptjs` para hash de password (compatible con Workers).
- Sesión cifrada en cookie httpOnly vía `useSession` de `@tanstack/react-start/server` (`SESSION_SECRET`). Payload: `{ clientId }`.
- Middleware `requireAuth` para todos los endpoints de cart/sales/configuracion.

## Carrito
- Al primer `add`, si el cliente no tiene carrito activo en `carritos`, se crea uno y se asocia.
- `detalle_carrito` mantiene cantidad por producto (upsert lógico: si existe, suma cantidad).

## Compra (transacción)
Dentro de `withTransaction`:
1. `SELECT ... FOR UPDATE` de los productos del carrito.
2. Verificar stock; si falta → `OutOfStockError`.
3. `INSERT` en `ventas` (estado `confirmada`, total calculado).
4. `INSERT` masivo en `detalle_venta` con `precio_unitario` y `subtotal`.
5. `UPDATE productos SET stock = stock - $cantidad`.
6. `DELETE` de `detalle_carrito` del carrito actual.
7. Retornar `id_venta` → frontend navega a `/compra-exitosa/:saleId`.

## Diseño
Tailwind con tokens semánticos en `src/styles.css`:
- Paleta cálida (rosa pastel, amarillo mantequilla, menta, lavanda) sobre crema.
- Bordes redondeados generosos (`--radius: 1.25rem`), sombras suaves.
- Tipografía: display redondeada + body legible.
- Componentes amigables: `ProductCard` con imagen grande, badge de precio, botón CTA grande.

## Secrets necesarios (build mode)
- `DATABASE_URL` (ya lo cargarás tú)
- `SESSION_SECRET` (lo solicitaré con add_secret)

## Dependencias a instalar
`pg`, `@types/pg`, `bcryptjs`, `@types/bcryptjs`, `zod` (si no está).

## Pre-requisito del usuario
Confirmar que la tabla `clientes` ya tiene (o tendrá antes del primer login) una columna `password_hash TEXT`. Si el nombre real es distinto (`password`, `contrasena`, etc.), indícalo para ajustar el mapper.

## Fuera de alcance (NO se implementará)
Migraciones/seeds, modificaciones de esquema (excepto `password_hash` que añades tú), recuperación de contraseña, verificación de email, OAuth, roles/admin, pasarela de pago, panel de administración, reviews, wishlist, i18n, PWA, tests.

Si apruebas, paso a build mode y empiezo por: secret `SESSION_SECRET` → pool + dominio + repositorios → services/controllers → rutas API → cliente API → UI.