# Student App Backend

Production-oriented REST API for the Visual Learning App.

## Stack

- Bun runtime
- TypeScript
- Express
- PostgreSQL
- Drizzle ORM
- Zod
- JWT admin authentication
- bcrypt-compatible password hashing via `bcryptjs`
- Pino logging
- Helmet, CORS, compression, rate limiting
- Multer uploads behind a storage abstraction

## Setup

```bash
npm install
cp .env.example .env
npm run db:migrate
npm run seed:admin
npm run dev
```

The server starts on `http://localhost:4000` by default.

## Scripts

- `npm run dev` - start with Bun watch mode
- `npm start` - start with Bun
- `npm run typecheck` - strict TypeScript check
- `npm run db:check` - validate Drizzle migrations
- `npm run db:generate` - generate migrations from schema changes
- `npm run db:migrate` - apply migrations
- `npm run db:studio` - open Drizzle Studio
- `npm run seed:admin` - create the initial admin from env values

## API

All routes are mounted under `/api`.

- `GET /api/health`
- `POST /api/admin/login`
- `POST /api/admin/logout`
- `GET /api/admin/profile`
- CRUD: `/api/standards`
- CRUD: `/api/subjects`
- CRUD: `/api/chapters`
- CRUD: `/api/topics`
- CRUD: `/api/topic-images`
- CRUD: `/api/tests`
- CRUD: `/api/questions`
- CRUD: `/api/options`
- CRUD: `/api/practices`
- Upload: `POST /api/uploads/media` (legacy alias: `POST /api/uploads/images`)

Protected routes require:

```text
Authorization: Bearer <accessToken>
```

Responses use a consistent shape:

```json
{ "success": true, "message": "...", "data": {} }
```

```json
{ "success": false, "message": "...", "errors": [] }
```

## Notes

Native `bcrypt` failed to install in this sandbox because its native build helper was unavailable. The implementation uses `bcryptjs`, which keeps bcrypt-compatible hashing without native module builds. It can be swapped to native `bcrypt` in deployment if native builds are enabled.
