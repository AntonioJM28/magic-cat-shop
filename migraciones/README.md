# Configuración de Supabase

Esta rama conserva la autenticación y las APIs actuales del servidor. No usa
Supabase Auth: clientes y encargados siguen iniciando sesión con las cuentas
guardadas en las tablas `clientes` y `encargados`, mediante el backend existente.

## Aplicar RLS

1. Abre **SQL Editor** en el proyecto de Supabase.
2. Copia y ejecuta [`001_seguridad_rls_catalogo.sql`](./001_seguridad_rls_catalogo.sql).
3. La migración habilita RLS en las tablas de `public`, elimina permisos directos
   de `anon` y `authenticated`, y permite únicamente leer categorías y productos
   activos. No crea usuarios ni importa datos.

El backend actual accede a PostgreSQL directamente con `pg`. Para conservar su
comportamiento, configura `DATABASE_URL` solo en el servidor con la URI de
PostgreSQL de Supabase (recomendado: **Session Pooler** y el rol propietario de
la base, normalmente `postgres`). Ese rol puede omitir RLS; por eso las APIs del
servidor deben seguir verificando sus sesiones antes de acceder a carritos,
ventas, clientes o administración. No pongas esa URI ni una clave `service_role`
en variables `VITE_` o en código del navegador.

## Catálogo y datos

El navegador usa `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` para leer
el catálogo bajo las políticas RLS. La clave publicable no concede escrituras con
esta migración.

No se transfieren datos. Las categorías existentes permanecen intactas; los
productos podrán cargarse posteriormente. Al cambiar `DATABASE_URL` a Supabase,
el registro de clientes funcionará allí. La cuenta administrativa debe existir
en `encargados` para que el login actual pueda autenticarla.

Si en el futuro se crean o recrean tablas en `public`, vuelve a habilitar RLS y
revisa los permisos antes de exponerlas mediante la API de Supabase.
