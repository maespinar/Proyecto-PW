# PrácticaLima · Backend

API REST del proyecto integrador, construida con **Node.js, Express, Sequelize y PostgreSQL**. Vive en `backend/` y se ejecuta de forma independiente del frontend.

## Requisitos

- Node.js 20 o superior
- PostgreSQL 14 o superior instalado localmente

## Configuración local

Los datos de conexión están directamente en `src/config/database.js`:

```js
const hostname = 'localhost'
const username = 'postgres'
const password = '1234'
const database = 'proyecto_pw_db'
const port = 5432
```

Cambia `password` por la contraseña de tu usuario de PostgreSQL. Si tu usuario o el nombre de la base son distintos, ajusta también `username` y `database`.

La base de datos debe existir antes de arrancar. Por ejemplo:

```sql
CREATE DATABASE proyecto_pw_db;
```

Luego:

```bash
cd backend
npm install
npm run seed -- --force
npm run dev
```

La API queda disponible en `http://localhost:3005`. La ruta de comprobación es `GET /api/health`. Al iniciar, `sequelize.sync()` crea las tablas que falten.

En otra terminal, el frontend se ejecuta con:

```bash
cd frontend
npm install
npm run dev
```

Si prefieres preparar las tablas manualmente, ejecuta `sql/schema.sql` en tu base de datos y luego `npm run seed`.

### Error `client password must be a string` o `password authentication failed`

Significa que la contraseña de `src/config/database.js` no es la correcta para tu PostgreSQL local. Revisa ese archivo y vuelve a ejecutar `npm run seed -- --force`.

Si no recuerdas la contraseña de `postgres`, puedes restablecerla desde pgAdmin o temporalmente con `pg_hba.conf` usando autenticación `trust` en localhost, reiniciar el servicio, ejecutar `ALTER USER postgres PASSWORD 'nueva_clave';` y volver a dejar `scram-sha-256`.

## Datos semilla

`npm run seed -- --force` sincroniza las tablas y carga:

- 46 usuarios de demostración (36 estudiantes y 10 empresas)
- 10 empresas
- 28 convocatorias `c01`–`c28`
- 149 postulaciones, incluidas las 23 de la bandeja de `c01`
- 5 convocatorias guardadas y el perfil completo de `est-001`

Credenciales de demostración:

| Rol | Correo | Contraseña |
| --- | --- | --- |
| Estudiante | `mariana.quispe@aloe.ulima.edu.pe` | `ulima123` |
| Empresa | `empresa@andesperu.example` | `empresa123` |

Las demás cuentas semilla usan `ulima123` (estudiantes) o `empresa123` (empresas). Las claves se guardan con `bcrypt`; nunca se almacenan en texto plano.

## Estructura

```text
backend/
├── app.js                  # Configuración de Express y middlewares
├── index.js                # Arranque local del servidor
├── seed.js                 # Carga de datos semilla
├── sql/schema.sql          # Esquema de referencia
└── src/
    ├── config/             # Sequelize y sincronización de la base
    ├── controllers/        # Entrada HTTP
    ├── data/seed.json      # Datos semilla autocontenidos
    ├── middleware/         # Autenticación, roles y errores
    ├── models/             # Entidades Sequelize
    ├── repositories/       # Acceso a datos
    ├── routes/             # Rutas /api
    ├── services/           # Reglas de negocio y validaciones
    └── utils/              # Serializadores, fechas, IDs y errores
```

## Endpoints principales

Todas las rutas cuelgan de `/api`.

### Autenticación

| Método | Ruta | Descripción |
| --- | --- | --- |
| `POST` | `/auth/login` | Inicia sesión y devuelve `token` + `usuario`. |
| `POST` | `/auth/logout` | Cierra la sesión actual. |
| `GET` | `/auth/me` | Devuelve el usuario autenticado. |
| `POST` | `/auth/registro/estudiante` | Registra un estudiante. |
| `POST` | `/auth/registro/empresa` | Registra una empresa. |
| `PUT` | `/auth/password` | Cambia la contraseña. |
| `POST` | `/auth/recuperacion` | Simulación del flujo de recuperación. |

Las rutas protegidas esperan `Authorization: Bearer <token>`.

### Perfil del estudiante

| Método | Ruta |
| --- | --- |
| `GET` | `/estudiantes/:id/perfil` |
| `PUT` | `/estudiantes/:id` |
| `POST`, `PUT`, `DELETE` | `/estudiantes/:id/habilidades[/:habilidadId]` |
| `POST`, `PUT`, `DELETE` | `/estudiantes/:id/experiencias[/:experienciaId]` |
| `POST`, `PUT`, `DELETE` | `/estudiantes/:id/enlaces[/:enlaceId]` |

### Convocatorias, empresas y postulaciones

| Método | Ruta | Descripción |
| --- | --- | --- |
| `GET` | `/convocatorias` | Catálogo con filtros `q`, `carrera`, `modalidad`, `jornada`, `distrito`, `empresaId`, `estado`. |
| `GET` | `/convocatorias/:id` | Detalle de una convocatoria. |
| `POST` | `/convocatorias` | Crea una convocatoria (empresa). |
| `PUT` | `/convocatorias/:id` | Actualiza una convocatoria propia. |
| `PATCH` | `/convocatorias/:id/estado` | Cambia el estado (`borrador`, `publicada`, `cerrada`). |
| `DELETE` | `/convocatorias/:id` | Elimina una convocatoria sin postulaciones. |
| `GET` | `/empresas` | Lista de empresas. |
| `GET` | `/empresas/:id` | Ficha de empresa. |
| `PUT` | `/empresas/:id` | Actualiza el perfil propio de la empresa. |
| `GET` | `/empresas/:id/convocatorias` | Convocatorias de la empresa. |
| `GET` | `/estudiantes/:id/postulaciones` | Postulaciones del estudiante. |
| `POST` | `/estudiantes/:id/postulaciones` | Crea una postulación. |
| `GET` | `/postulaciones/:id` | Detalle de una postulación. |
| `PATCH` | `/postulaciones/:id/retirar` | Retira una postulación propia. |
| `GET` | `/estudiantes/:id/guardadas` | Convocatorias guardadas. |
| `POST` | `/estudiantes/:id/guardadas` | Guarda una convocatoria. |
| `DELETE` | `/estudiantes/:id/guardadas/:convocatoriaId` | Quita una convocatoria guardada. |

### Bandeja de la empresa

| Método | Ruta | Descripción |
| --- | --- | --- |
| `GET` | `/convocatorias/:id/postulantes` | Postulantes de una convocatoria propia. |
| `PATCH` | `/convocatorias/:id/postulaciones/estado` | Cambia el estado de una o varias postulaciones. |
| `PUT` | `/convocatorias/:id/postulaciones/:postulacionId/nota` | Guarda una nota interna. |
| `GET` | `/convocatorias/:id/postulaciones/:postulacionId/perfil` | Perfil del postulante. |

## Ejecución local de ambas aplicaciones

Abre dos terminales desde la raíz del repositorio.

Terminal 1, backend:

```bash
cd backend
npm install
npm run seed -- --force
npm run dev
```

Terminal 2, frontend:

```bash
cd frontend
npm install
npm run dev
```

El backend escucha en `http://localhost:3005` y el frontend en `http://localhost:5173`. Si cambias el puerto del backend, actualiza `BASE_URL` en `frontend/src/api.js`.

## Notas de alcance

- La recuperación de contraseña es una simulación académica: no envía correos.
- No se cargan PDF ni se validan RUC o identidades con servicios externos.
- Las sesiones se guardan en la tabla `sesiones` con vencimiento de 7 días.
