# Free-tier deployment: Vercel + Render + Neon + Upstash

This is the recommended public-demo topology for MxKahoot:

| Component | Service | Why |
|---|---|---|
| React/Vite frontend | Vercel Hobby | Static hosting, HTTPS, Git deploys |
| Spring Boot API + SockJS/STOMP | Render Free web service | Docker and WebSocket support |
| PostgreSQL | Neon Free | Persistent Postgres without the 30-day expiry of Render Free Postgres |
| Redis | Upstash Redis Free | Managed TLS Redis for game/session state |
| Uploaded images/videos | Not persistent on this topology | See the media limitation below |

## Before you deploy

Push this repository to GitHub. Do not commit `.env` files, database URLs, Redis passwords,
or JWT secrets. The root `render.yaml` configures the backend service; it leaves sensitive
values for the Render dashboard.

The existing `web/vercel.json` is required for SPA route refreshes. It currently has a
staged deletion in this working tree, so restore that file before deploying the frontend:

```bash
git restore --staged web/vercel.json
git restore web/vercel.json
```

If that deletion was intentional, create an equivalent Vercel rewrite instead:

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

## 1. Create the database in Neon

1. Create a Neon project and copy its connection details.
2. In Render, set these backend variables. Use the **pooled** Neon hostname if Neon provides one:

   | Variable | Value |
   |---|---|
   | `DB_URL` | `jdbc:postgresql://<host>/<database>?sslmode=require` |
   | `DB_USER` | Neon database user |
   | `DB_PASS` | Neon password |

Flyway runs automatically when the API starts, so no separate migration command is required.

## 2. Create Redis in Upstash

Create a Redis database with TLS enabled, then add these backend variables in Render:

| Variable | Value |
|---|---|
| `REDIS_HOST` | Upstash endpoint hostname only (no `https://` or `rediss://`) |
| `REDIS_PORT` | TLS port shown by Upstash |
| `SPRING_DATA_REDIS_PASSWORD` | Upstash Redis password/token |
| `SPRING_DATA_REDIS_SSL_ENABLED` | `true` |

If Upstash shows a Redis username, set `SPRING_DATA_REDIS_USERNAME` as well (usually
`default`). Do not use its REST URL/token as `REDIS_HOST`.

## 3. Deploy the backend on Render

1. In Render, choose **New > Blueprint** and select the GitHub repository. Render reads
   `render.yaml`; choose the **Free** instance.
2. Add the database and Redis variables from the previous steps.
3. Generate a strong `JWT_SECRET` (the blueprint can generate one, or use
   `openssl rand -base64 48`).
4. Initially set `CORS_ORIGINS` to a temporary value. After Vercel is deployed, replace it
   with the exact production frontend URL, for example `https://mxkahoot.vercel.app`.
5. Set `MEDIA_BASE_URL` to `https://<your-render-service>.onrender.com/media` after Render
   gives the API its public domain.
6. Deploy and confirm `https://<your-render-service>.onrender.com/actuator/health` returns
   `{"status":"UP"}`.

## 4. Deploy the frontend on Vercel

1. Import the same GitHub repository in Vercel and set **Root Directory** to `web`.
2. Keep `npm ci`, `npm run build`, and `dist` as the install, build, and output settings.
3. Set these **Production** environment variables before deploying:

   | Variable | Value |
   |---|---|
   | `VITE_API_URL` | `https://<your-render-service>.onrender.com/api/v1` |
   | `VITE_WS_URL` | `wss://<your-render-service>.onrender.com/ws` |

   These values are public build-time configuration, not secrets.
4. Deploy. Copy the Vercel production URL, set Render `CORS_ORIGINS` to exactly that URL,
   then redeploy the backend.

## 5. Verify

1. Register a user and create a quiz.
2. Open a private/incognito window, join using the PIN, and confirm that the lobby updates.
3. Start and complete a game, then test the report/export screen.
4. Refresh a nested frontend route to confirm the SPA rewrite works.

## Required environment variables

| Variable | Secret? | Purpose |
|---|---:|---|
| `DB_URL`, `DB_USER`, `DB_PASS` | Yes | PostgreSQL connection |
| `REDIS_HOST`, `REDIS_PORT` | No | Redis endpoint |
| `SPRING_DATA_REDIS_PASSWORD` | Yes | Hosted Redis authentication |
| `SPRING_DATA_REDIS_USERNAME` | Usually no | Only if Redis provider specifies it |
| `SPRING_DATA_REDIS_SSL_ENABLED` | No | Must be `true` for TLS Redis |
| `JWT_SECRET` | Yes | JWT signing secret; at least 32 random bytes |
| `CORS_ORIGINS` | No | Exact Vercel URL; comma-separated only for deliberate additional origins |
| `MEDIA_BASE_URL` | No | Public API `/media` URL returned after an upload |
| `VITE_API_URL`, `VITE_WS_URL` | No | Public URLs compiled into Vercel's JavaScript bundle |

## Free-tier limitations

- Render Free services spin down after 15 idle minutes. The next API/WebSocket connection can
  take about a minute and existing sockets disconnect on a restart. This makes the setup
  appropriate for demos and hobby testing, not a live event with availability requirements.
- The Render filesystem is ephemeral. The app's current local upload feature will lose media
  on a restart, redeploy, or spin-down. Avoid uploads for the demo, or add an object-storage
  integration (for example Cloudinary or S3-compatible storage) before relying on uploads.
- Neon Free storage/compute and Upstash Free command/storage allowances are limited. Monitor
  their dashboards and back up important data.
- Vercel's Hobby tier is intended for personal/non-commercial projects. The frontend rebuilds
  whenever `VITE_API_URL` or `VITE_WS_URL` changes.

For an always-on, production-grade quiz service, budget for an always-on API instance and
persistent object storage before inviting users.
