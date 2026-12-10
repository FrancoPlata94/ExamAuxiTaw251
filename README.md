# Sistema de Biblioteca - TAW-251

API REST de biblioteca con **NestJS + TypeORM + MySQL**, autenticación JWT y subida de portadas con Multer.

## Requisitos

- Node.js
- MySQL (XAMPP, Laragon, etc.)

Crear la base de datos:

```sql
CREATE DATABASE biblioteca_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

## Configuración

Copiar `.env.example` a `.env` y ajustar los datos:

```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=biblioteca_db

JWT_SECRET=cambia_esta_clave_por_una_segura

PORT=3000
```

## Ejecutar

```bash
npm install
npm run start:dev
```

- **Raíz:** http://localhost:3000 → redirige a la documentación
- **Swagger:** http://localhost:3000/docs
- **Scalar:** http://localhost:3000/reference

TypeORM tiene `synchronize: true`, por lo que las tablas `usuario` y `libro` se crean automáticamente al arrancar.

## Endpoints

### Auth

| Método | Ruta | Token | Descripción |
|---|---|---|---|
| POST | `/auth/register` | No | Registra un usuario (bcrypt, no devuelve password) |
| POST | `/auth/login` | No | Login con email/password, devuelve JWT |

### Libros

| Método | Ruta | Token | Descripción |
|---|---|---|---|
| GET | `/libros` | No | Lista todos los libros |
| GET | `/libros/:id` | No | Obtiene un libro (404 si no existe) |
| POST | `/libros` | Sí | Crea un libro (409 si el ISBN ya existe) |
| PATCH | `/libros/:id` | Sí | Actualiza un libro (404 / 409) |
| DELETE | `/libros/:id` | Sí | Elimina un libro (404) |
| POST | `/libros/:id/portada` | Sí | Sube la portada (`multipart/form-data`, campo `portada`) |

Rutas protegidas: `Authorization: Bearer <token>`.

### Usuarios

| Método | Ruta | Token | Descripción |
|---|---|---|---|
| GET | `/usuarios` | Sí | Lista usuarios (sin contraseñas) |

## Subida de portada

- Solo se aceptan imágenes **jpg, jpeg o png**.
- Tamaño máximo: **2 MB**.
- El nombre del archivo se genera con `randomUUID` para evitar sobrescrituras.
- Se guarda en `uploads/` y la ruta queda en el campo `portada` como `/uploads/<archivo>`.
- La imagen se puede ver en `http://localhost:3000/uploads/<archivo>`.

## Flujo rápido de prueba

1. `POST /auth/register`:

```json
{
  "username": "juanperez",
  "email": "juan@correo.com",
  "password": "secreto123"
}
```

2. `POST /auth/login` con el mismo email/password y copiar el `token`.

3. En Swagger/Scalar pulsar **Authorize** y pegar el token (sin la palabra `Bearer`).

4. `POST /libros`:

```json
{
  "titulo": "Cien años de soledad",
  "autor": "Gabriel García Márquez",
  "isbn": "978-0307474728",
  "anioPublicacion": 1967,
  "stock": 5
}
```

5. `POST /libros/<id>/portada` → campo `portada` → seleccionar una imagen jpg/jpeg/png de máximo 2 MB.

6. Abrir la ruta devuelta en `portada`, por ejemplo:

```
http://localhost:3000/uploads/abc123.png
```

## Códigos HTTP

| Caso | Código |
|---|---|
| Registro / libro creado | 201 |
| Consulta, actualización, eliminación o portada correcta | 200 |
| DTO inválido, archivo no imagen o archivo > 2 MB | 400 |
| Sin token / token inválido / login incorrecto | 401 |
| Libro inexistente | 404 |
| Email repetido / ISBN repetido | 409 |

## Estructura

```
src/
  auth/        login, registro, guard JWT
  usuario/     entidad, DTO, controller y service de usuarios
  libro/       CRUD de libros y subida de portada
  common/      configuración de Multer y filtro de errores
```

## Notas

- `UpdateLibroDto` usa `PartialType(CreateLibroDto)`.
- La validación global usa `whitelist: true` y `forbidNonWhitelisted: true`.
- Los parámetros `:id` se validan con `ParseIntPipe`.
- La respuesta de registro nunca incluye la contraseña.
- `.env`, `node_modules`, `dist` y las imágenes de `uploads/` no se suben al repositorio.
- El plugin CLI de Swagger está desactivado en `nest-cli.json` para evitar problemas con rutas que contienen `ñ`; la documentación funciona igual desde los decoradores.
