# helppeople

Monorepo Turborepo con tres apps que hablan entre sí:

```
┌───────┐  HTTP/JSON   ┌─────────────┐    NATS msgs    ┌──────────┐
│  web  │ ───────────▶ │ api-gateway │ ──────────────▶ │   core   │ ──▶ Postgres
│ Next  │              │  NestJS     │ ◀────────────── │  NestJS  │
└───────┘              └─────────────┘                 │ (NATS µ) │
                                                       └──────────┘
```

- **web** (`apps/web`) — Next.js 16 (puerto **3001**). Server Components para SSR + Server Actions para mutaciones.
- **api-gateway** (`apps/api-gateway`) — NestJS HTTP (puerto **3000**). Expone REST, valida con `class-validator`, reenvía a core vía NATS.
- **core** (`apps/core`) — NestJS NATS microservicio. Domain logic + persistencia TypeORM/Postgres. Arquitectura hexagonal (domain / application / infrastructure).

Paquetes compartidos:

- **`@repo/contracts`** — DTOs, tipos y patterns NATS compartidos entre apps. Fuente única de verdad.
- **`@repo/shared`** — Infraestructura NestJS reutilizable: `ConfigurationModule`, `DatabaseModule`, `LoggerService`, `ExceptionService`, filters HTTP/RPC, helpers (`@RequestId()`, `RequestIdMiddleware`, `sendToRpc`), `BaseConfig<T>`.
- **`@repo/ui`**, **`@repo/eslint-config`**, **`@repo/jest-config`**, **`@repo/typescript-config`** — utilities de monorepo.

## Endpoints

| Método | Ruta | Body |
|---|---|---|
| GET | `/solicitudes` | — |
| POST | `/solicitudes` | `{ descripcion: string }` |
| GET | `/solicitudes/:id` | — |
| PUT | `/solicitudes/:id/estado` | `{ estado: PENDIENTE \| EN_PROCESO \| COMPLETADA \| RECHAZADA }` |

Toda petición acepta o genera un header `x-request-id` que viaja por todo el flujo (gateway → NATS → use-case → logs).

## Arrancar el proyecto

Hay dos modos: con Docker (no necesitas Node ni pnpm en tu máquina) o local (watch mode para desarrollo).

### Modo Docker (recomendado para probar end-to-end)

**Prerrequisitos:** Docker + Docker Compose.

Levanta los 5 servicios (postgres, nats, core, api-gateway, web):

```bash
docker compose up --build
```

URLs:

- Web: http://localhost:3001
- API: http://localhost:3000/solicitudes
- NATS monitoring: http://localhost:8223
- Postgres: `localhost:5433` (usuario/pass: `postgres`, db: `core`)

> Los puertos host de NATS (4223) y Postgres (5433) están movidos para no chocar con otros proyectos. Dentro de la red docker siguen siendo 4222 y 5432.

Apagar:

```bash
docker compose down       # mantiene volumen postgres
docker compose down -v    # borra datos de Postgres
```

### Modo local (desarrollo, watch mode)

**Prerrequisitos:**

- Node ≥ 20
- pnpm 8.15.5 (vía corepack: `corepack enable`)
- Postgres y NATS corriendo (lo más fácil: levantar solo esos dos con Docker)

```bash
docker compose up -d postgres nats
pnpm install
pnpm dev
```

Esto corre `nest start --watch` para core y api-gateway, y `next dev` para web. Cada `.env` por app define los hostnames (en local apuntan a `localhost`; en compose, a los nombres de servicio).

Si solo quieres una app:

```bash
pnpm --filter core dev
pnpm --filter api-gateway dev
pnpm --filter web dev
```

## Variables de entorno

Cada app tiene su propio `.env` con un `.env.example` de referencia.

**Patrón de doble modo** — un solo `.env` por app sirve para ambos modos:

| Modo | Hostnames usados |
|---|---|
| Local (`pnpm dev`) | El `.env` literal: apunta a `localhost` con los puertos host expuestos (`5433` postgres, `4223` NATS). |
| Docker (`docker compose up`) | El `.env` se carga vía `env_file:`, y `docker-compose.yml` sobreescribe `NATS_URL`, `DB_HOST`, `DB_PORT`, `INTERNAL_API_URL` con los hostnames internos de la red docker (`postgres`, `nats`, `api-gateway`). |

Por eso los `.env` quedan con valores **localhost** y no necesitas tocarlos para alternar entre modos.

### `apps/core/.env.example`

```
NATS_URL=nats://localhost:4223
DB_HOST=localhost
DB_PORT=5433
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=core
DB_SYNC=true              # solo dev; en prod usa migraciones
DB_LOGGING=false
```

### `apps/api-gateway/.env.example`

```
PORT=3000
NATS_URL=nats://localhost:4223
```

### `apps/web/.env.example`

```
PORT=3001
INTERNAL_API_URL=http://localhost:3000   # SSR fetch (en compose se sobreescribe a http://api-gateway:3000)
NEXT_PUBLIC_API_URL=http://localhost:3000  # browser fetch
```

Las clases `EnvironmentVariables` (en cada `apps/*/src/config/infrastructure/validation/`) validan estos valores en el bootstrap con `class-validator`. Si falta uno requerido, la app no arranca.

## Estructura

```
.
├── apps/
│   ├── api-gateway/         # HTTP gateway → NATS client
│   ├── core/                # NATS microservice + DB
│   └── web/                 # Next.js
├── packages/
│   ├── contracts/           # DTOs, tipos, NATS patterns
│   ├── shared/              # Infra Nest (config, db, exceptions, logger, helpers)
│   ├── ui/
│   ├── eslint-config/
│   ├── jest-config/
│   └── typescript-config/
├── docker-compose.yml
└── turbo.json
```

Las apps Nest siguen arquitectura hexagonal por feature:

```
apps/core/src/modules/solicitudes/
├── domain/             # tipos, interfaces, errores, providers enum
├── application/        # use-cases (lógica)
└── infrastructure/
    ├── nats/           # @MessagePattern handlers
    ├── persistence/    # TypeORM entity + repo
    └── solicitudes.module.ts
```

## Comandos comunes

```bash
pnpm dev                            # todo en watch
pnpm build                          # todo
pnpm lint                           # todo
pnpm format                         # prettier en .ts/.tsx/.md

pnpm --filter <app|package> dev     # solo uno
pnpm --filter <app|package> build
```

## Test rápido del flujo

Con compose levantado:

```bash
# Crear
curl -X POST http://localhost:3000/solicitudes \
  -H "Content-Type: application/json" \
  -d '{"descripcion":"prueba end-to-end"}'

# Listar
curl http://localhost:3000/solicitudes

# Detalle
curl http://localhost:3000/solicitudes/<id>

# Cambiar estado
curl -X PUT http://localhost:3000/solicitudes/<id>/estado \
  -H "Content-Type: application/json" \
  -d '{"estado":"EN_PROCESO"}'
```

O navega en el browser: http://localhost:3001

## Telemetría / Logs (Grafana + Loki + Alloy)

El stack docker levanta también:

- **Loki** (`http://localhost:3100`) — storage de logs (puerto raro, no se usa directo).
- **Alloy** (`http://localhost:12345`) — agente que lee el docker socket, parsea los JSON que emiten las apps y los pushea a Loki.
- **Grafana** (`http://localhost:3002`) — UI. Login: `admin / admin`.

Los logs viajan así, sin que las apps sepan que existe Loki:

```
core ─┐
api-gateway ┼──→ stdout (JSON)  ──→  Alloy (docker socket)  ──→  Loki  ──→  Grafana UI
web ─┘
```

### Formato de cada línea

`LoggerService` emite siempre JSON estructurado:

```json
{"timestamp":"2026-05-10T17:02:09.951Z","level":"info","context":"StoreSolicitudUseCase","requestId":"abc-123","message":"Start to store solicitud"}
```

Alloy extrae `level` y `context` como **labels** (cardinalidad baja) y `requestId` como **structured_metadata** (cardinalidad alta — está OK porque no indexa).

### Queries útiles en Grafana → Explore → Loki

```logql
# Todos los logs del proyecto
{service=~"helppeople-.+"}

# Solo errores y warnings
{service=~"helppeople-.+", level=~"error|warn"}

# Una request concreta — recorrer api-gateway + core con el mismo requestId
{service=~"helppeople-.+"} | json | requestId="abc-123"

# Volumen de logs por servicio (últimos 5 min)
sum by (service) (count_over_time({service=~"helppeople-.+"} [5m]))
```

El dashboard `helppeople — logs` queda provisionado con 4 paneles (logs en vivo, errores/warnings, tasa por nivel, trazador por requestId).

### Gotchas operacionales con Alloy

**Rebuild de apps** (`docker compose up --build core api-gateway`): Docker reemplaza los containers con IDs nuevos y Alloy queda tail-eando los viejos (verás `No such container` en `docker logs helppeople-alloy`). Reinícialo:

```bash
docker compose restart alloy
```

**Cambiar `config.alloy`**: un `restart` simple no recarga los tailers Docker existentes. Hay que recrear el container:

```bash
docker compose up -d --force-recreate alloy
```

### Qué se loguea y qué no

Alloy solo captura logs de **apps**: `core`, `api-gateway`, `web`. La infra (`postgres`, `nats`, `loki`, `grafana`, el propio `alloy`) **no** se loguea para evitar ruido y el loop self-referential donde Loki acabaría logueando sus propios pushes. Si necesitas debug de infra, usa `docker logs <container>` directamente.

### Migración a Kubernetes

El stack está pensado para que migre fácil. Sustitución 1:1:

| docker-compose service | Helm chart equivalente |
|---|---|
| `loki` | `grafana/loki` (modo `simple-scalable` o `distributed`) |
| `alloy` | `grafana/alloy` como DaemonSet |
| `grafana` | `grafana/grafana` |

Lo único que cambia en `infra/alloy/config.alloy` es `discovery.docker` → `discovery.kubernetes`. Las apps no cambian nada — siguen escribiendo JSON a stdout.
