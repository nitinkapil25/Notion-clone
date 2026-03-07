# Notion Clone (Offline-First Notes App)

A full-stack notes application inspired by Notion, with a block editor, local-first data storage, and a PostgreSQL-backed API.

## Features

- Create, rename, favorite, and delete notes pages
- Block-based rich text editing with BlockNote
- Sidebar navigation with favorites and recent updates
- Offline-first local persistence using IndexedDB (Dexie)
- Server API for pages, blocks, and sync
- Automatic seed data on first server start

## Tech Stack

- Frontend: React, TypeScript, Vite, Tailwind CSS, Radix UI
- Editor: BlockNote
- Local storage: Dexie (IndexedDB)
- Backend: Express, TypeScript
- Database: PostgreSQL
- ORM/Schema: Drizzle ORM + drizzle-kit + Zod

## Project Structure

```text
client/           React app (UI, editor, local storage hooks)
server/           Express server and API routes
shared/           Shared schema + API contract types
script/build.ts   Production build script (client + server)
drizzle.config.ts Drizzle database config
```

## Prerequisites

- Node.js 20+
- npm
- PostgreSQL database URL (Neon/Postgres works)

## Environment Variables

Create a `.env` file in the project root:

```env
DATABASE_URL="postgresql://<user>:<password>@<host>/<db>?sslmode=require"
PORT=5000
```

Notes:

- `DATABASE_URL` is required.
- `PORT` is optional (defaults to `5000`).

## Installation

Clone the repository and install dependencies.

```
git clone <your-repo-url>
cd notion-clone
npm install
```
```

## Database Setup

Push the Drizzle schema to your database:

```bash
npm run db:push
```

## Run in Development

```bash
npm run dev
```

Open:

- `http://localhost:5000`

The Express server runs the API and Vite middleware together on one port.

## Build and Run Production

```bash
npm run build
npm start
```

## Available Scripts

- `npm run dev`: Start development server (`tsx server/index.ts`)
- `npm run build`: Build client and bundle server into `dist/`
- `npm start`: Run production bundle from `dist/index.cjs`
- `npm run check`: Type-check the project
- `npm run db:push`: Push Drizzle schema to PostgreSQL

## API Overview

- `GET /api/pages`
- `GET /api/pages/:id`
- `POST /api/pages`
- `PUT /api/pages/:id`
- `DELETE /api/pages/:id`
- `GET /api/pages/:pageId/blocks`
- `POST /api/blocks/batch`
- `POST /api/sync/push`

Shared route contracts and validation are defined in `shared/routes.ts`.



## Author
Nitn kapil
 LinkedIn: https://www.linkedin.com/in/nitin-kapil-313188328/

