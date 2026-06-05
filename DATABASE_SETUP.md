# Configuración de Base de Datos - Magic Cat Shop

## Problema Detectado

Estás recibiendo **"Error interno del servidor"** en registro y login porque:

1. **No hay archivo `.env` configurado** - Las variables de entorno necesarias no están definidas
2. **`DATABASE_URL` no está definido** - El pool de PostgreSQL no puede conectarse
3. **`SESSION_SECRET` no está configurado** - Las sesiones no funcionan correctamente

## Solución

### Paso 1: Crear el archivo `.env`

1. En la raíz del proyecto (`magic-cat-shop/`), crea un archivo llamado `.env`
2. Copia el contenido de `.env.example` como plantilla:

```env
DATABASE_URL=postgresql://usuario:contraseña@localhost:5432/magic_cat_db
SESSION_SECRET=tu-clave-super-secreta-de-minimo-32-caracteres
```

### Paso 2: Configurar PostgreSQL

**Opción A: PostgreSQL local**

```bash
# Instalar PostgreSQL si no lo tienes
# En Windows, descargar desde https://www.postgresql.org/download/windows/

# Crear la base de datos
createdb magic_cat_db

# Conectarse a la DB
psql -U postgres -d magic_cat_db

# Crear la tabla de clientes (si no existe)
CREATE TABLE clientes (
  id_cliente SERIAL PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  telefono VARCHAR(50),
  direccion VARCHAR(500),
  fecha_registro TIMESTAMP DEFAULT NOW()
);

# Crear otros índices para mejor rendimiento
CREATE INDEX idx_clientes_email ON clientes(LOWER(email));
```

**Opción B: Base de datos en la nube**

Si prefieres usar un servicio en la nube:

- **Neon** (https://neon.tech) - PostgreSQL gratuito
- **Supabase** (https://supabase.com) - PostgreSQL + autenticación
- **Railway** (https://railway.app) - PostgreSQL sencillo
- **Render** (https://render.com) - PostgreSQL con SSL

Una vez configurada, obtén la URL de conexión y actualiza `DATABASE_URL` en `.env`.

### Paso 3: Configurar SESSION_SECRET

Genera una clave segura:

```bash
# En PowerShell o terminal
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copia el resultado en `SESSION_SECRET` en el `.env`.

### Paso 4: Reiniciar el servidor

```bash
# Para en el servidor actual (Ctrl+C)
# Reinstala dependencias (por si acaso)
bun install

# Reinicia el servidor
bun run dev
```

## Verificación

Para verificar que todo está funcionando:

1. Abre las DevTools (F12) → Network
2. Intenta registrarte con un nuevo usuario
3. En Network, verifica:
   - La solicitud POST a `/api/auth/register` devuelve **201** (éxito)
   - No hay errores de conexión a la base de datos
4. Intenta hacer login

## Posibles Errores Residuales

Si aún tienes problemas, revisa estos puntos:

### "ECONNREFUSED" - PostgreSQL no está corriendo
```bash
# Verificar si PostgreSQL está activo
pg_isready -h localhost -p 5432

# En Windows, reinicia el servicio desde Servicios (services.msc)
# O si usas Neon/Supabase, verifica la URL
```

### "relation 'clientes' does not exist"
La tabla no existe. Ejecuta el SQL de creación anterior.

### "Credenciales inválidas" en login pero el usuario existe
Puede haber un problema con bcrypt. Verifica:
- El usuario fue creado correctamente en la DB
- El password_hash se guardó correctamente

Para verificar en la DB:
```sql
SELECT id_cliente, nombre, email, password_hash FROM clientes;
```

### Las cookies de sesión no se guardan
Verifica que en `session.ts`:
```typescript
cookie: {
  httpOnly: true,
  sameSite: "none" as const,  // Necesario para desarrollo local
  secure: true,
  path: "/",
}
```

Si estás en desarrollo local sin HTTPS, cambia a:
```typescript
secure: false,  // Solo para desarrollo local
```

## Archivos Clave

Los siguientes archivos contienen la lógica de autenticación:

- [src/server/db/pool.server.ts](../src/server/db/pool.server.ts) - Conexión a BD
- [src/server/controllers/auth.controller.ts](../src/server/controllers/auth.controller.ts) - Endpoints
- [src/server/services/auth.service.ts](../src/server/services/auth.service.ts) - Lógica de auth
- [src/server/repositories/clients.repository.ts](../src/server/repositories/clients.repository.ts) - Acceso a BD
- [src/server/http/session.ts](../src/server/http/session.ts) - Gestión de sesiones

## Estructura de Respuestas Esperadas

### Registro exitoso (201)
```json
{
  "user": {
    "id": 1,
    "nombre": "Juan Pérez",
    "email": "juan@example.com",
    "telefono": null,
    "direccion": null,
    "fechaRegistro": "2026-06-05T12:34:56Z"
  }
}
```

### Login exitoso (200)
```json
{
  "user": {
    "id": 1,
    "nombre": "Juan Pérez",
    "email": "juan@example.com",
    "telefono": null,
    "direccion": null,
    "fechaRegistro": "2026-06-05T12:34:56Z"
  }
}
```

### Error de validación (400)
```json
{
  "error": "Datos inválidos",
  "details": [...]
}
```

### Error de conflicto - email duplicado (409)
```json
{
  "error": "Ya existe una cuenta con ese correo"
}
```

---

¿Necesitas ayuda con alguno de estos pasos?
