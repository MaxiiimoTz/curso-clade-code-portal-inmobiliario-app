# Portal Inmobiliario — SDD

Proyecto base para desarrollar un portal inmobiliario utilizando **Spec-Driven Development (SDD)** con Claude Code.

## Estructura

```text
.
├── CLAUDE.md
└── specs/
    └── portal-inmobiliario/
        ├── spec.md
        ├── plan.md
        └── tasks.md
```

## Documentos

### `CLAUDE.md`

Contiene las instrucciones permanentes que Claude Code debe seguir durante el desarrollo.

### `spec.md`

Define **qué debe hacer la aplicación**: funcionalidades, usuarios, propiedades, filtros, imágenes, ubicación, contacto, administración y criterios de aceptación.

### `plan.md`

Define **cómo se construirá técnicamente**: arquitectura, PostgreSQL, API REST, autenticación, Cloudinary, Google Maps, Web3Forms y separación de responsabilidades.

### `tasks.md`

Divide la implementación en una secuencia incremental de tareas.

## Desarrollo local

Requisitos: Node.js 20.19 o superior (recomendado 24) y PostgreSQL 16+.

```bash
npm install                 # también genera Prisma Client
cp .env.example .env        # completa los valores (DATABASE_URL, etc.)
npm run db:migrate          # crea la base si no existe y aplica migraciones
npm run db:seed             # carga datos de demostración (opcional)
npm run dev                 # http://localhost:3000
```

Comprueba la conexión con la base de datos en `GET /api/health`
(`200 {"status":"ok","database":"up"}` o `503` si PostgreSQL no responde).

Scripts disponibles:

| Script                      | Descripción                                          |
| --------------------------- | ---------------------------------------------------- |
| `npm run dev`               | Servidor de desarrollo                               |
| `npm run build`             | Build de producción                                  |
| `npm start`                 | Ejecuta el build de producción                       |
| `npm run lint`              | ESLint                                               |
| `npm run typecheck`         | Genera tipos de rutas de Next.js y ejecuta `tsc`     |
| `npm test`                  | Pruebas unitarias (Vitest)                           |
| `npm run test:integration`  | Pruebas contra PostgreSQL en la base `<base>_test`   |
| `npm run db:generate`       | Genera Prisma Client en `src/generated/prisma`       |
| `npm run db:migrate`        | Crea y aplica migraciones en desarrollo              |
| `npm run db:migrate:deploy` | Aplica migraciones pendientes (producción/CI)        |
| `npm run db:migrate:status` | Estado de las migraciones                            |
| `npm run db:seed`           | Carga datos de demostración (idempotente)            |

Stack: Next.js 16 (App Router, Turbopack) + React 19 + TypeScript estricto + Tailwind CSS 4 +
PostgreSQL + Prisma ORM 7 (driver adapter `@prisma/adapter-pg`).

### Base de datos

- **ORM:** Prisma 7. Esquema en `prisma/schema.prisma`, migraciones en `prisma/migrations`
  y configuración de conexión en `prisma7.config.ts` (lee `DATABASE_URL` de `.env`).
- **Modelo:** `User`, `Property`, `PropertyImage`, `Feature` (muchos a muchos vía `PropertyFeature`),
  `Favorite` e `Inquiry`. Restricciones en la base: email único y en minúsculas, favorito único por
  usuario y propiedad, una sola imagen principal por propiedad, `publicId` de Cloudinary único y
  valores numéricos no negativos. Al eliminar una propiedad se eliminan sus imágenes, características
  asociadas y favoritos; sus consultas se conservan con el título de la propiedad.
- **Seed:** `prisma/seed/seed-data.ts` define 13 características y 26 propiedades de venta y arriendo
  (casas, departamentos, terrenos, oficinas, locales y otros) en 17 comunas y 7 regiones, con precios
  en USD (arriendo mensual), destacadas y borradores. Es idempotente (ids fijos) y no se ejecuta con
  `NODE_ENV=production`. Incluye 65 fotos de demostración de Unsplash (galerías de 1 a 3 fotos, la
  primera como principal) guardadas directamente en `property_images` con `publicId` `seed/…`; no están
  en Cloudinary. Aún no incluye usuarios (llegan con la autenticación).
- **Pruebas de integración:** `npm run test:integration` crea (si falta) la base `<base>_test`,
  aplica migraciones y vacía las tablas antes de cada prueba. Nunca usa la base de desarrollo.
- **Búsqueda:** `properties.search_text` guarda título, descripción, comuna, ciudad y región en
  minúsculas y sin tildes (extensión `unaccent`); lo mantiene un trigger y tiene un índice de
  trigramas (`pg_trgm`). `search` se divide en palabras y todas deben aparecer: "nunoa" encuentra
  "Ñuñoa" y "casa vitacura" encuentra la casa de Vitacura.
- **Filtros de ubicación:** `commune_slug`, `city_slug` y `region_slug` ("Las Condes" → `las-condes`)
  los mantiene el mismo trigger, con índices propios; el catálogo los usa como `?commune=las-condes`.
- **Tras cambiar el esquema** (`npm run db:migrate` + `npm run db:generate`), reinicia `npm run dev`:
  el cliente de Prisma se reutiliza entre recargas y no detecta el cliente regenerado.
- **Capas:** solo `src/repositories` usa el cliente de Prisma (`src/lib/database/prisma-client.ts`,
  marcado `server-only`); los Route Handlers llaman a `src/services`, nunca a la base directamente.

### API REST pública

| Método y ruta                | Descripción                                                                 |
| ---------------------------- | --------------------------------------------------------------------------- |
| `GET /api/properties`        | Propiedades publicadas, más recientes primero. Búsqueda `search` (máx. 100) y filtros combinables (AND): `operation` (`SALE` \| `RENT`), `type`, `minPrice`, `maxPrice`, `bedrooms` y `bathrooms` (mínimos), `minUsableArea`, `commune`, `city` y `region` (slugs como `las-condes`) y `featured`. Paginación `page` (≥ 1) y `pageSize` (1–50, por defecto 12). Responde `{ data, pagination }`. |
| `GET /api/properties/locations` | Comunas, ciudades y regiones con propiedades publicadas (`{ slug, name }`), para los filtros. |
| `GET /api/properties/{id}`   | Detalle de una propiedad publicada con galería y características. Responde `{ data }`. |
| `GET /api/health`            | Estado de la aplicación y de PostgreSQL.                                    |

Errores con formato `{ "message": "...", "status": 400 }`: `400` parámetros o id no válidos,
`404` propiedad inexistente o no publicada, `500` error interno (sin detalles). Los contratos
están en `src/types/property-api.ts`. Flujo: Route Handler (`src/app/api`) → servicio
(`src/services`) → repositorio (`src/repositories`) → PostgreSQL.

### Frontend

- Los componentes consumen la API REST desde el navegador con TanStack Query
  (`src/hooks`, cliente en `src/lib/api`); nunca acceden a la base de datos.
- La landing (`/`) es una página estática: hero con buscador (navega a
  `/properties?search=…&operation=…`), propiedades destacadas, en venta y en arriendo
  (con estados de carga, vacío y error con reintento) y llamadas a la acción.

### pgAdmin (opcional)

Administrador web de PostgreSQL en Docker, accesible solo desde este equipo en
<http://localhost:5050> (modo escritorio, sin login de pgAdmin). La conexión
"Postgres local (Docker)" se registra desde `docker/pgadmin/servers.json`; la contraseña
de PostgreSQL se pide la primera vez que te conectas.

```bash
docker run -d --name pgadmin --restart always \
  -p 127.0.0.1:5050:80 \
  --add-host host.docker.internal:host-gateway \
  -e PGADMIN_CONFIG_SERVER_MODE=False \
  -e PGADMIN_CONFIG_MASTER_PASSWORD_REQUIRED=False \
  -e PGADMIN_DEFAULT_EMAIL=pgadmin@example.com \
  -e PGADMIN_DEFAULT_PASSWORD=no-usado-en-modo-escritorio \
  -e PGADMIN_SERVER_JSON_FILE=/pgadmin4/servers.json \
  -v pgadmin-data:/var/lib/pgadmin \
  -v "$(pwd)/docker/pgadmin/servers.json:/pgadmin4/servers.json:ro" \
  dpage/pgadmin4:latest
```

## Comenzar con Claude Code

Abre Claude Code desde la raíz del repositorio y utiliza:

```text
Lee CLAUDE.md y todos los documentos del directorio
specs/portal-inmobiliario/.

Analiza la especificación, el plan técnico y la lista de tareas.

Comienza únicamente con la primera tarea pendiente de tasks.md.
No avances a la siguiente tarea hasta que te lo indique.
```

Para continuar posteriormente:

```text
Continúa con la siguiente tarea pendiente de tasks.md.

Consulta spec.md y plan.md cuando sea necesario.
Implementa únicamente esa tarea, valida los cambios y márcala
como completada cuando esté correctamente terminada.

No avances a la siguiente tarea.
```
