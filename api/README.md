# API

Express server and one-shot RSS fetch job. Both talk to Neon Postgres.

## Environment

Copy `.env.example` to `.env`.

| Variable | Used by | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | API and fetch job | Pooled Neon connection string |
| `DATABASE_URL_UNPOOLED` | migrate | Direct Neon connection string |
| `PORT` | API | HTTP port, default `4000` |
| `CORS_ORIGIN` | API | Allowed browser origin |

Never commit real connection strings.

## Migrate

Creates the `stories` table and indexes:

```bash
npm run migrate
```

The same script is also available as `npm run db:migrate`.

## Fetch job

Downloads each source feed, keeps items from the last 7 days, and inserts new stories:

```bash
npm run fetch
```

The job exits `0` even if some feeds fail. It exits non-zero only when the database is unreachable.

## API server

```bash
npm run dev
```

- `GET /health`
- `GET /api/stories`
- `GET /api/categories`
