# Static Equipment Inventory

A read-only equipment inventory with a React and TypeScript frontend. The frontend loads a generated JSON export; PostgreSQL is used by the server-side seed and export scripts, not by a running API server.

## Features

- Lists equipment and its type, manufacturer, model, serial number, tag, location, and status.
- Filters by equipment type and manufacturer.
- Searches equipment tags using case-insensitive partial matching.
- Shows a detail panel for a selected equipment record.
- Displays loading, error, and empty states.

## Technologies

- React, TypeScript, and Vite
- PostgreSQL with `pg` and `dotenv` for the database scripts

## Project structure

```text
public/
  equipment.json                 Generated frontend data
server/
  src/config/database.ts         PostgreSQL connection pool and env validation
  src/scripts/schema.sql         Initial database tables
  src/scripts/schema.ts          Idempotent schema setup
  src/scripts/seed.ts            Sample-data seeder
  src/scripts/export.ts          Writes the JSON export
src/
  features/equipment/
    components/                  Equipment table and detail panel
    services/                    JSON data service
    types/                       Equipment types
```

## Prerequisites

- Node.js and npm compatible with the versions in the package manifests
- A running PostgreSQL instance
- A PostgreSQL role with permission to create tables and to read/write the inventory tables

## Setup and data workflow

Install the frontend dependencies from the repository root:

```sh
npm install
```

Install the server-script dependencies and configure the database:

```sh
cd server
npm install
cp .env.example .env
```

Edit `server/.env` and set `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, and `DB_PASSWORD` for your PostgreSQL instance. Replace the example password before use. Keep `.env` files private; they are ignored by Git.

Create the initial tables, seed the inventory, and export the JSON:

```sh
npm run schema
npm run seed
npm run export
```

The schema command creates `manufacturers` and `equipment` tables only when they do not already exist. It does not migrate or alter existing tables. The seed script inserts the sample manufacturers and up to 50 deterministic equipment records; unique manufacturer names and tags prevent duplicates on repeated runs. The export script writes `public/equipment.json` at the repository root.

The frontend reads `/equipment.json` from Vite's public directory. Start the frontend from the repository root:

```sh
cd ..
npm start
```

## Manual test checklist

Run these checks with the app started and the exported equipment data available:

- [ ] Select **Server** and **Dell** together; confirm only Dell servers remain. Change either filter and confirm the other filter stays applied.
- [ ] Type `TAG-0001` into the tag search; confirm the matching row appears as you type. Search for `NO-MATCH`; confirm the no-results message appears.
- [ ] Open a row's details; confirm its fields match the selected row. Close the panel with the button, overlay, and Escape key; confirm it closes.
- [ ] Clear the filters and tag search; confirm the full inventory list returns.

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
