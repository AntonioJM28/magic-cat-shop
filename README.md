# Magic Cat Gift

Aplicación de tienda construida con TanStack Start, React y PostgreSQL. La rama
`supabase` usa Supabase como PostgreSQL y el cliente de Supabase para leer el
catálogo público.

## Arquitectura actual

- **Base de datos y operaciones del servidor:** PostgreSQL de Supabase mediante
  `pg`. El backend existente conserva el login propio con bcrypt y sesiones,
  además de registro de clientes, carrito, ventas y administración. No se usa
  Supabase Auth.
- **Catálogo del navegador:** el SDK `@supabase/supabase-js` consulta las tablas
  `categorias` y `productos` usando la clave publicable y las políticas RLS.
- **RLS:** está habilitado en las nueve tablas de `public`. Los roles `anon` y
  `authenticated` solo tienen permiso de lectura para categorías y productos
  activos; no tienen acceso directo a datos de clientes, encargados, carritos,
  ventas, pagos o detalles.
- **Datos de prueba:** Supabase contiene cinco categorías, 30 productos y 60
  ventas de prueba distribuidas en 30 días. Las ventas están asociadas a un
  cliente de prueba.

La conexión del backend usa el rol propietario `postgres`, que puede omitir RLS.
Por eso los endpoints del servidor deben seguir exigiendo y validando sus
sesiones antes de acceder a datos privados. Nunca se debe enviar `DATABASE_URL`
al navegador ni incluirla en una variable `VITE_`.

## Configuración local

1. Instala dependencias con `bun install`.
2. Copia `.env.example` a `.env`.
3. Configura las variables:

   - `DATABASE_URL`: URI PostgreSQL de Supabase, preferiblemente **Session
     Pooler** para el backend Node. Incluye la contraseña de la base; si tiene
     caracteres reservados de URI, codifícalos correctamente.
   - `SESSION_SECRET`: secreto aleatorio de al menos 32 caracteres para firmar
     las sesiones.
   - `VITE_SUPABASE_URL`: URL del proyecto Supabase.
   - `VITE_SUPABASE_PUBLISHABLE_KEY`: clave publicable del proyecto. Esta clave
     se entrega al navegador; RLS debe limitar todo acceso público.

4. Ejecuta `bun run dev`.

El `.env` está excluido de Git. No subas `DATABASE_URL`, `SESSION_SECRET`,
contraseñas de usuarios ni claves `service_role`. La clave publishable no es un
secreto, pero debe usarse únicamente con políticas RLS correctas.

## Migraciones de Supabase

El SQL que configura RLS está en
[`migraciones/001_seguridad_rls_catalogo.sql`](./migraciones/001_seguridad_rls_catalogo.sql).
Ya fue aplicado al proyecto Supabase de esta rama. Para un entorno nuevo,
ejecútalo en el **SQL Editor** y lee primero
[`migraciones/README.md`](./migraciones/README.md).

La migración no copia datos ni crea cuentas. Si se recrean tablas, revisa y vuelve
a aplicar las políticas antes de exponerlas por la API pública.

## Validación

```powershell
bun run lint
bun run build
```

Antes de desplegar, configura las cuatro variables en el proveedor de hosting:
`DATABASE_URL` y `SESSION_SECRET` como secretos del servidor; las dos variables
`VITE_…` como configuración de build del cliente. Prueba en el entorno publicado
el registro/inicio de sesión de clientes, el login administrativo, el carrito,
checkout y la lectura del catálogo.
