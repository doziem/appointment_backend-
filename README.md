# Authentication

The Express API exposes these rate-limited endpoints:

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`

Customer registration requires `name`, `email`, `password`, and `role` set to
`"customer"`; `phone` is optional. Provider registration uses `role` set to
`"provider"` and also requires `business_name` and `category`.

Login accepts `email` and `password`. Successful registration and login return
a JWT and a public user object:

```json
{
  "token": "<jwt>",
  "user": {
    "id": 1,
    "name": "Example User",
    "email": "user@example.com",
    "phone": null,
    "role": "customer"
  }
}
```

# Providers

- `GET /api/v1/provider?q=&category=&page=&limit=` searches providers.
- `GET /api/v1/provider/:id` returns provider details, active services, and
  availability hours.
- `GET /api/v1/provider/:id/slots?service_id=&date=` returns available booking
  slots for a provider's service.
- `GET /api/v1/provider/me` returns the authenticated provider's profile.
- `PUT /api/v1/provider/me` updates the authenticated provider's profile and
  contact phone. The profile endpoints require a provider bearer token.

The `:id` in public provider routes is the provider profile ID, not the user ID.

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
   `sslmode=verify-full`. Set `CORS_ORIGIN` to exactly your frontend's origin,
   such as `https://example.com`. The API requires this setting and permits
   only that single origin.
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