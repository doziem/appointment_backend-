# Database migration

Set `DATABASE_URL` in `.env` to your Neon PostgreSQL connection string with
`sslmode=verify-full`, then run:

```powershell
npm run db:migrate
```

The migration applies `src/db/schema.sql` in a transaction. The API also runs
it on startup. It creates missing tables and indexes but does not update
existing tables to match schema changes.

# Deploy to Render

1. Commit and push the project, including `render.yaml` and `package-lock.json`,
   to your Git repository. Do not commit `.env`.
2. In Render, select **New > Blueprint** and connect the repository and branch.
3. When prompted, set `DATABASE_URL` to your Neon connection string, including
   `sslmode=verify-full`. Set `CORS_ORIGIN` to your frontend's origin, such as
   `https://example.com`, or a comma-separated list of origins. Use `*` only
   if access from any origin is intended.
4. Deploy the Blueprint. Render generates `JWT_SECRET`; if existing JWTs must
   remain valid, replace it in the service's environment with the existing
   secret and redeploy.
5. Open `https://<your-service>.onrender.com/health` to check the service and
   database connection. The app runs the database migration at startup.

The Blueprint uses Render's free web service plan, which can spin down when
idle. Change the plan if an always-on service is needed. Render supplies `PORT`;
the app listens on that port and `0.0.0.0`. The Neon database must be reachable
from Render and its user must be able to create the schema and `btree_gist`
extension. Never use the Docker Compose hostname `postgres` for Neon.