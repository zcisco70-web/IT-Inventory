# IT Inventory

Gestor de inventario de equipos informáticos e incidencias de soporte, hecho con **MEAN stack**
(MongoDB, Express, Angular, Node) en TypeScript, con API REST.

## Estructura
- `backend/` — API REST (Express + Mongoose + TypeScript)
- `frontend/src/app/` — Servicio y componente Angular (standalone)
- `WORK_PLAN.md` — Ejemplo de plan de trabajo y evaluación

## Puesta en marcha

### Backend
```bash
cd backend
cp .env.example .env
npm install
npm run seed   # datos de prueba
npm run dev    # http://localhost:3000
```
Requiere MongoDB local (`docker run -d -p 27017:27017 mongo`).

### Frontend
```bash
npx @angular/cli new frontend-app --standalone --routing=false --style=css
# Copia frontend/src/app/* a frontend-app/src/app/ (sustituyendo app.component.ts y app.config.ts)
cd frontend-app && ng serve   # http://localhost:4200
```

## Endpoints
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET/POST | `/api/devices`, `/api/tickets` | Listar (con filtros por query) / crear |
| GET/PUT/DELETE | `/api/<colección>/:id` | Detalle / editar / borrar |
| POST | `/api/tickets/:id/close` | Cerrar incidencia |
| GET | `/api/export/<colección>.csv` | Descarga en CSV |
| GET | `/api/stats` | Estadísticas con aggregation pipelines |

## Ideas para ampliar
- Autenticación JWT y roles
- Tests con Jest + Supertest
- Docker / docker-compose
