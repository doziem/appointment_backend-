# Database migration

Set `DATABASE_URL` in `.env` to your Neon PostgreSQL connection string with
`sslmode=verify-full`, then run:

```powershell
npm run db:migrate
```

The migration applies `src/db/schema.sql` in a transaction. The API also runs
it on startup. It creates missing tables and indexes but does not update
existing tables to match schema changes.