# Static Equipment Inventory

A read-only equipment inventory with a React and TypeScript frontend. The frontend loads a generated JSON export; PostgreSQL is used by the server-side seed and export scripts, not by a running API server.

## Features

- Lists equipment and its type, manufacturer, model, serial number, tag, location, and status.
- Filters by equipment type and manufacturer.
- Searches equipment tags using case-insensitive partial matching.
- Shows a detail panel for a selected equipment record.
- Displays loading, error, and empty states.

## Application Screenshot

The screenshot shows the equipment inventory running with the seeded equipment list.

![Static Equipment Inventory running application](docs/image/Screenshot%20From%202026-12-31%2011-47-00.png)

## Technologies

- React, TypeScript, and Vite
- PostgreSQL 16 with `pg` and `dotenv` for the database scripts
- Docker Compose for a PostgreSQL container; a local PostgreSQL installation is not required

## Database design

```text
manufacturers (1) ──< models (1) ──< equipment
```

- `manufacturers` stores unique manufacturer names.
- `models` belongs to exactly one manufacturer through its non-null foreign key. `(manufacturer_id, name)` is unique, so a manufacturer cannot have duplicate model names.
- `equipment` references a non-null `model_id`; its manufacturer and model name are obtained by joining through `models`.

The equipment table also enforces:

- `type` is either `Server` or `Switch`.
- `status` is `Active`, `Maintenance`, or `Retired`.
- `serial_number` is unique. The existing unique `tag` constraint remains.

The JSON export joins all three tables and keeps the existing frontend contract: each equipment object still has `manufacturer` and `model` string properties. The frontend reads the JSON path configured by `VITE_EQUIPMENT_JSON_PATH`, relative to Vite's base URL; by default this is `public/equipment.json`. It does not connect directly to PostgreSQL.

`server/src/scripts/schema.sql` initializes the normalized schema for a new, empty database. It does not migrate the previous schema or alter existing tables. To replace the old design, first preserve any data you need, then create a fresh database (or remove the old Docker volume) and initialize it with this schema.

## Setup

Use a Node.js version supported by both packages' `engines` ranges. With nvm, run `nvm use` from the repository root to select the version in `.nvmrc`.

### Install project dependencies

From the repository root:

```sh
npm install
cd server
npm install
cp .env.example .env
```

Edit `server/.env`. Set a private `DB_PASSWORD` and configure `DB_NAME`, `DB_USER`, and `DB_PORT` as needed. `DB_HOST=localhost` is for the scripts running on your host; Compose publishes the database on that port. Do not commit `.env`.

`EQUIPMENT_OUTPUT_DIRECTORY` and `EQUIPMENT_OUTPUT_FILE` configure the JSON export destination. Relative directories are resolved from `server/`; the example writes to `../public/equipment.json`, which is the file loaded by the frontend.

Set `VITE_EQUIPMENT_JSON_PATH` in the repository-root `.env` to the matching relative path (for example, `equipment.json`). The path and Vite-provided `BASE_URL` are validated when the frontend loads equipment. The data path must stay within the public directory and end in `.json`; `BASE_URL` must be a supported Vite base value such as `/`, `./`, `/inventory/`, or an absolute HTTP(S) URL ending in `/`.

### Start PostgreSQL with Docker Compose

Run these commands from `server/`:

```sh
docker compose up -d
docker compose ps
docker compose logs -f db
```

Compose uses `postgres:16-alpine`. The database name, user, password, and published port come from `DB_NAME`, `DB_USER`, `DB_PASSWORD`, and `DB_PORT` in `.env`. Data persists in the `equipment-postgres-data` Docker volume.

On the first start with a new volume, PostgreSQL runs `src/scripts/schema.sql` from its initialization directory. Initialization scripts only run when the data directory is empty. This project expects a fresh database for the redesigned schema; `npm run schema` does not migrate existing tables. Preserve any needed data before replacing an existing database or volume.

Stop the database without removing its data:

```sh
docker compose stop
```

Start it again:

```sh
docker compose up -d
```

Remove the container and network but keep the data volume:

```sh
docker compose down
```

Permanently remove the database and its persisted data:

```sh
docker compose down -v
```

### Initialize, seed, and export

With the database running, execute from `server/`:

```sh
npm run schema
npm run seed
npm run export
```

The seeder inserts manufacturers first, then manufacturer-specific models, then 50 deterministic equipment records referencing those models. It is safe to rerun: manufacturer/model conflicts and existing tags are skipped. The export destination is configured by `EQUIPMENT_OUTPUT_DIRECTORY` and `EQUIPMENT_OUTPUT_FILE`.

Start the frontend from the repository root:

```sh
npm start
```

## Join query and index evaluation

This query joins the complete `manufacturers → models → equipment` relationship and selects Cisco equipment:

```sql
SELECT manufacturers.name AS manufacturer, models.name AS model,
       equipment.id, equipment.name, equipment.type, equipment.status
FROM manufacturers
JOIN models ON models.manufacturer_id = manufacturers.id
JOIN equipment ON equipment.model_id = models.id
WHERE manufacturers.name = 'Cisco'
ORDER BY equipment.id;
```

`models_manufacturer_name_key` is a unique B-tree index on `(manufacturer_id, name)`; its leading `manufacturer_id` column also supports the model-to-manufacturer foreign key. `idx_equipment_model_id` indexes the equipment-to-model foreign key.

The following plans were captured with PostgreSQL 16.16 after seeding five manufacturers, nine models, and 50 equipment records. `ANALYZE` was run before each plan. The first plan was captured after dropping `idx_equipment_model_id`; the second was captured after recreating it.

### Before `idx_equipment_model_id`

```text
Sort  (cost=4.22..4.25 rows=11 width=54) (actual time=0.114..0.116 rows=13 loops=1)
  Sort Key: equipment.id
  Sort Method: quicksort  Memory: 26kB
  Buffers: shared hit=3
  ->  Hash Join  (cost=2.24..4.03 rows=11 width=54) (actual time=0.079..0.092 rows=13 loops=1)
        Hash Cond: (equipment.model_id = models.id)
        Buffers: shared hit=3
        ->  Seq Scan on equipment  (cost=0.00..1.50 rows=50 width=39) (actual time=0.006..0.009 rows=50 loops=1)
              Buffers: shared hit=1
        ->  Hash  (cost=2.21..2.21 rows=2 width=23) (actual time=0.040..0.041 rows=2 loops=1)
              Buckets: 1024  Batches: 1  Memory Usage: 9kB
              Buffers: shared hit=2
              ->  Hash Join  (cost=1.07..2.21 rows=2 width=23) (actual time=0.033..0.035 rows=2 loops=1)
                    Hash Cond: (models.manufacturer_id = manufacturers.id)
                    Buffers: shared hit=2
                    ->  Seq Scan on models  (cost=0.00..1.09 rows=9 width=21) (actual time=0.002..0.003 rows=9 loops=1)
                          Buffers: shared hit=1
                    ->  Hash  (cost=1.06..1.06 rows=1 width=10) (actual time=0.013..0.014 rows=1 loops=1)
                          Buckets: 1024  Batches: 1  Memory Usage: 9kB
                          Buffers: shared hit=1
                          ->  Seq Scan on manufacturers  (cost=0.00..1.06 rows=1 width=10) (actual time=0.006..0.007 rows=1 loops=1)
                                Filter: (name = 'Cisco'::text)
                                Rows Removed by Filter: 4
                                Buffers: shared hit=1
Planning:
  Buffers: shared hit=127 read=1 dirtied=1
Planning Time: 0.977 ms
Execution Time: 0.208 ms
```

### After `idx_equipment_model_id`

```text
Sort  (cost=4.22..4.25 rows=11 width=54) (actual time=0.078..0.081 rows=13 loops=1)
  Sort Key: equipment.id
  Sort Method: quicksort  Memory: 26kB
  Buffers: shared hit=3
  ->  Hash Join  (cost=2.24..4.03 rows=11 width=54) (actual time=0.056..0.068 rows=13 loops=1)
        Hash Cond: (equipment.model_id = models.id)
        Buffers: shared hit=3
        ->  Seq Scan on equipment  (cost=0.00..1.50 rows=50 width=39) (actual time=0.004..0.008 rows=50 loops=1)
              Buffers: shared hit=1
        ->  Hash  (cost=2.21..2.21 rows=2 width=23) (actual time=0.036..0.037 rows=2 loops=1)
              Buckets: 1024  Batches: 1  Memory Usage: 9kB
              Buffers: shared hit=2
              ->  Hash Join  (cost=1.07..2.21 rows=2 width=23) (actual time=0.030..0.032 rows=2 loops=1)
                    Hash Cond: (models.manufacturer_id = manufacturers.id)
                    Buffers: shared hit=2
                    ->  Seq Scan on models  (cost=0.00..1.09 rows=9 width=21) (actual time=0.001..0.002 rows=9 loops=1)
                          Buffers: shared hit=1
                    ->  Hash  (cost=1.06..1.06 rows=1 width=10) (actual time=0.020..0.020 rows=1 loops=1)
                          Buckets: 1024  Batches: 1  Memory Usage: 9kB
                          Buffers: shared hit=1
                          ->  Seq Scan on manufacturers  (cost=0.00..1.06 rows=1 width=10) (actual time=0.007..0.008 rows=1 loops=1)
                                Filter: (name = 'Cisco'::text)
                                Rows Removed by Filter: 4
                                Buffers: shared hit=1
Planning:
  Buffers: shared hit=31 read=1
Planning Time: 0.442 ms
Execution Time: 0.203 ms
```

The planner chose the same hash joins and sequential scan of `equipment` both times. Execution times were 0.208 ms before and 0.203 ms after, a difference too small to treat as a measured improvement; the table is tiny, and scanning its single data page is cheaper than an index lookup. The index is retained to support model-based lookups and foreign-key operations as the inventory grows, not because this small sample demonstrated a speedup.

## Manual verification

Run the app with the exported data and check:

- [ ] Select **Server** and **Dell** together; confirm only Dell servers remain. Change either filter and confirm the other filter stays applied.
- [ ] Type `TAG-0001` into the tag search; confirm the matching row appears as you type. Search for `NO-MATCH`; confirm the no-results message appears.
- [ ] Open a row's details; confirm its fields match the selected row. Close the panel with the button, overlay, and Escape key; confirm it closes.
- [ ] Clear the filters and tag search; confirm the full inventory list returns.

To inspect database constraints and relationship counts:

```sh
docker compose exec db sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
```

At the `psql` prompt, use `\d equipment`, `\d models`, and run the three-table join above. To verify constraints manually, attempt an equipment insert with an unsupported type/status or a serial number already present; PostgreSQL should reject each statement.

## Available checks

Run frontend checks from the repository root:

```sh
npm run lint
npm run format:check
npm run build
```

`npm run build` runs the TypeScript project build before producing the Vite production bundle.

Run the server TypeScript check from `server/`:

```sh
npm run typecheck
```

Format project files with `npm run format` from the repository root. This command writes formatting changes.

## Self-Evaluation — Static Equipment Inventory

Scores below evaluate the project against the Phase 1 — Static Equipment Inventory criteria.

| Dimension                                  |    Score (1–4) | Evidence                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ------------------------------------------ | -------------: | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1 — Functionality                         |  4 — Exemplary | `server/src/scripts/seed.ts` generates 50 deterministic equipment records. The root `package.json` starts Vite with `npm start`; `src/App.tsx` loads and renders the data, and `src/features/equipment/components/EquipmentTable.tsx` opens a detail view from an equipment-name button. `src/features/equipment/components/EquipmentFilterBar.tsx` supports type, manufacturer, and live tag search. `src/App.tsx` and `EquipmentTable.tsx` render empty states for no records and no matching results. |
| D2 — Code Quality & Architecture           | 3 — Proficient | `src/features/equipment/types/equipment.types.ts` exports the shared `Equipment` type, and a search of TypeScript source found no `any` types. `App.tsx`, `EquipmentFilterBar.tsx`, `EquipmentTable.tsx`, and `EquipmentDetailPanel.tsx` have distinct page, filter, table, and dialog responsibilities. The fetch service is isolated under `src/features/equipment/services/`, but not under the rubric's specified `src/api/`; ESLint passes with `npm run lint`.                                     |
| D3 — Validation, Security & Error Handling |  4 — Exemplary | `server/src/scripts/seed.ts` uses parameterized SQL and `ON CONFLICT` for manufacturer, model, and equipment-tag inserts, making reruns non-duplicating. `server/src/config/database.ts` loads credentials from `.env`, and `server/src/config/environment.validation.ts` validates them. Database credentials are not in client-side code.                                                                                                                                                              |
| D4 — Developer Experience (DX)             |  4 — Exemplary | The Setup and Initialize, seed, and export sections document `npm run seed` and `npm start`. Both `.env.example` and `server/.env.example` are tracked. The Application Screenshot section embeds the existing running-app screenshot.                                                                                                                                                                                                                                                                   |
| D5 — Testing & Observability               |  4 — Exemplary | The Manual verification section provides four checklist scenarios. `src/App.test.tsx` uses React Testing Library to render the app and exercise filtering and dialog interactions.                                                                                                                                                                                                                                                                                                                       |

**Total score:** 19/20

**Ship bar:** 15/20, with no dimension below 3 — **Met** (lowest score: 3).

**Reviewed by:** self

**Date:** 2026-12-31
