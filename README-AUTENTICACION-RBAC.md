Login Successful API — actualización JWT + RBAC

Esta versión adapta la guía de aprendizaje al proyecto recibido. Se conserva Express + TypeScript + PostgreSQL + Prisma y los nombres de archivos que ya existían.

## 1. Archivos relevantes

- `src/auth/roles.ts`: roles válidos (`ADMIN`, `GUARDA`, `INSTRUCTOR`).
- `src/auth/authenticated-user.ts`: identidad autenticada disponible en `req.user`.
- `src/auth/jwt.ts`: firma y verificación JWT HS256, emisor/audiencia y expiración de 15 minutos.
- `src/services/auth.service.ts`: login, validación de cuenta activa y comparación bcrypt.
- `src/routes/auth.routes.ts`: `POST /auth/login` y `GET /auth/me`.
- `src/middlewares/auth.middleware.ts`: autenticación Bearer y autorización por rol.
- `src/routes/loan.router.ts`: archivo de rutas de préstamos que ya existía en el ZIP. Se conserva ese nombre (la guía lo llama `loan.routes.ts`).
- `prisma/patches/add_user_password_hash.sql`: parche seguro e idempotente para una base existente.

La guía menciona `bd.sql`; en este proyecto el archivo real se llama `db.sql`, por eso se actualizó `db.sql`.

## 2. Instalar dependencias

Desde la raíz del proyecto:

```bash
npm install
```

Se agregaron `jsonwebtoken`, `bcryptjs` y `@types/jsonwebtoken`. `bcryptjs` ya contiene sus tipos, así que no hace falta `@types/bcryptjs`.

## 3. Configurar PostgreSQL y JWT

Copia `.env.example` como `.env` y coloca las credenciales reales de tu PostgreSQL. No compartas el archivo `.env`.

En PowerShell puedes generar una clave aleatoria para JWT así:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Copia el resultado en `JWT_SECRET` del `.env`. Debe tener al menos 32 bytes.

## 4. Actualizar la base de datos existente

El modelo Prisma y `db.sql` ya incluyen `password_hash`. Si tu base ya estaba creada, ejecuta una sola vez:

```bash
npx prisma db execute --schema prisma/schema.prisma --file prisma/patches/add_user_password_hash.sql
npm run db:generate
```

No borres tablas ni reinicies la base. El parche usa `IF NOT EXISTS` y se puede repetir.

El script `db:generate` ahora sí ejecuta `prisma generate --schema prisma/schema.prisma`.

## 5. Asignar contraseña a las cuentas de prueba

Los usuarios que ya existen en el seed no tenían contraseña. El login no aceptará una cuenta con `password_hash` vacío.

En PowerShell, genera un hash bcrypt sin mostrar la contraseña:

```powershell
$securePassword = Read-Host "Contraseña temporal" -AsSecureString
$pointer = [IntPtr]::Zero
try {
  $pointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)
  $env:INITIAL_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer)
  node -e "require('bcryptjs').hash(process.env.INITIAL_PASSWORD, 12).then(console.log)"
} finally {
  Remove-Item Env:INITIAL_PASSWORD -ErrorAction SilentlyContinue
  if ($pointer -ne [IntPtr]::Zero) {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer)
  }
}
```

Copia el hash que imprime el comando y actualiza la cuenta correspondiente desde pgAdmin o `psql`:

```sql
UPDATE users
SET password_hash = '$2b$12$kqaa4jN8zL6u2cGW1yUhvOZNYFYhCA18csg.MfsqOPKoQCizrVkCi'
WHERE email = 'instructor.ti@sena.edu.co';
```

Repite con `admin.sena@sena.edu.co` e `instructor.ti@sena.edu.co`, usando contraseñas temporales diferentes. No guardes contraseñas en texto plano.

## 6. Construir y arrancar

```bash
npm run db:generate
npm run build
npm run dev
```

La API conserva el puerto `5000` por defecto. La salud está disponible en `GET http://localhost:5000/api/v1/health`.

## 7. Endpoints de autenticación

### Login público

`POST http://localhost:5000/api/v1/auth/login`

```json
{
  "email": "guarda.seguridad@sena.edu.co",
  "password": "LA_CONTRASEÑA_QUE_CONFIGURASTE"
}
```

Una respuesta exitosa contiene `data.accessToken`, `data.expiresIn` (900 segundos) y un perfil sin hash ni contraseña.

### Perfil protegido

`GET http://localhost:5000/api/v1/auth/me`

Encabezado:

```text
Authorization: Bearer TU_TOKEN
```

## 8. Matriz RBAC para préstamos

| Acción | ADMIN | GUARDA | INSTRUCTOR |
|---|---|---|---|
| Crear préstamo | No | Sí; se asigna el guarda autenticado | No |
| Buscar préstamos | Todos | Solo los creados por él | Solo los asignados a él |
| Consultar préstamo por ID | Todos | Solo los creados por él | Solo los asignados a él |
| Aceptar préstamo | No | No | Sí; solo si está asignado a ese instructor |

Para crear un préstamo, el cuerpo contiene `roomId`, `instructorId` y `numeroPc`. No se acepta `guardaId` desde el cliente: se toma del JWT. El servicio valida que `instructorId` corresponda a un instructor activo.

## 9. Prueba rápida en Postman

1. `POST /api/v1/auth/login` con credenciales de guarda.
2. Copia `data.accessToken`.
3. `POST /api/v1/loans` con Bearer Token y cuerpo:
   ```json
   {
     "roomId": "UUID_REAL_DE_LA_SALA",
     "instructorId": "UUID_REAL_DEL_INSTRUCTOR",
     "numeroPc": 12
   }
   ```
4. Inicia sesión como el instructor indicado.
5. `PUT /api/v1/loans/ID_DEL_PRESTAMO/accept` con el token de ese instructor.

Pruebas negativas:
- Sin token en `/loans`: `401 Unauthorized`.
- Token inválido o vencido: `401 Unauthorized`.
- Guarda intenta aceptar: `403 Forbidden`.
- Instructor diferente intenta aceptar: `403 Forbidden`.
- Login con datos inválidos: `400 Bad Request`.

## 10. Importante sobre esta entrega

El código y la configuración se actualizaron en el ZIP. En este entorno no fue posible descargar las dependencias del registro npm por un error de conexión DNS (`EAI_AGAIN`), así que no se pudo ejecutar `npm install`, generar el cliente Prisma ni confirmar `npm run build` aquí. Al abrir el proyecto en tu computador, ejecuta los comandos de las secciones 2 y 6. Si TypeScript muestra algún error, comparte el resultado para corregirlo sobre esta misma versión.
