# Deploying MxKahoot (demo)

MxKahoot is a full stack: **React (static)** + **Spring Boot** + **PostgreSQL** + **Redis**,
with **WebSockets** for live gameplay. It can't run on static-only hosting (e.g. GitLab
Pages) — it needs a machine that runs containers. Two supported paths below.

Production images are verified building & running via `docker-compose.prod.yml`.

---

## Path C — Railway (backend) + Vercel (frontend) — **recommended for public demo**

**Completely free.** Railway gives $5/month of credit (a Spring Boot + PG + Redis stack
uses ~$0.50–$1/day on the smallest plan — enough for a week-long demo). Vercel is
free for static/frontend forever. Both support HTTPS and WebSockets out of the box.

### Prerequisites
- A **GitHub account** (free at github.com) — Railway and Vercel both connect to GitHub.
- This repo pushed to a **GitHub repository** (public or private, both work).

### Step 1 — Push the code to GitHub

```bash
# In the repo root:
git remote add github https://github.com/<your-username>/<your-repo>.git
git push github main          # or master — whatever your branch is named
```

> If you haven't created the GitHub repo yet: github.com → New repository → create it
> (leave it empty, no README), then run the commands above.

---

### Step 2 — Set up Railway (backend + PostgreSQL + Redis)

1. Go to **railway.app → New Project → Deploy from GitHub repo** and connect your repo.
2. Railway will try to auto-detect the project. Since this is a monorepo, click
   **"Configure"** on the detected service and set **Root Directory = `backend`**.
   Railway will find `backend/railway.json` + `backend/Dockerfile` automatically.

3. In the same project, click **"Add a Service" → Database → PostgreSQL**.
   Railway provisions a managed Postgres and makes its connection details available
   as template variables (e.g. `${{Postgres.PGHOST}}`).

4. Click **"Add a Service" → Database → Redis**.
   Same thing — Railway provisions Redis.

5. Go back to your **backend service → Variables** tab. Add these:

   | Variable | Value |
   |---|---|
   | `SPRING_PROFILES_ACTIVE` | `prod` |
   | `DB_URL` | `jdbc:postgresql://${{Postgres.PGHOST}}:${{Postgres.PGPORT}}/${{Postgres.PGDATABASE}}` |
   | `DB_USER` | `${{Postgres.PGUSER}}` |
   | `DB_PASS` | `${{Postgres.PGPASSWORD}}` |
   | `REDIS_HOST` | `${{Redis.REDISHOST}}` |
   | `REDIS_PORT` | `${{Redis.REDISPORT}}` |
   | `REDIS_PASSWORD` | `${{Redis.REDISPASSWORD}}` |
   | `JWT_SECRET` | *(run `openssl rand -base64 48` locally and paste the result)* |
   | `CORS_ORIGINS` | *(leave blank for now — fill in after Vercel gives you a frontend URL in Step 3)* |

6. **Generate a public domain for the backend:**
   Backend service → **Settings → Networking → Generate Domain**.
   You'll get something like `mxkahoot-backend-production.up.railway.app`.
   Copy it — you need it in Step 3.

7. Now go back and fill in `CORS_ORIGINS` once you know the Vercel frontend URL
   (after Step 3). Come back and set it to `https://<your-vercel-app>.vercel.app`.

8. Railway will auto-deploy. Watch the **Deployments** tab — the Spring Boot app
   takes ~3–4 min to build (Maven + Docker). Health check hits `/actuator/health`.

---

### Step 3 — Set up Vercel (frontend)

1. Go to **vercel.com → Add New Project → Import Git Repository** → select your GitHub repo.
2. **Override the Root Directory** to `web`.
3. Vercel auto-detects Vite. Keep the defaults:
   - Build command: `npm run build`
   - Output directory: `dist`
   - Install command: `npm ci`
4. Under **Environment Variables**, add:

   | Variable | Value |
   |---|---|
   | `VITE_API_URL` | `https://<your-railway-backend-domain>/api/v1` |
   | `VITE_WS_URL` | `wss://<your-railway-backend-domain>/ws` |

   Replace `<your-railway-backend-domain>` with the domain from Step 2 step 6.

5. Click **Deploy**. Vercel builds in ~1 min and gives you a URL like
   `mxkahoot.vercel.app`.

6. **Go back to Railway** → backend service → Variables → set
   `CORS_ORIGINS = https://mxkahoot.vercel.app` (your actual Vercel URL).
   Railway re-deploys automatically.

---

### Step 4 — Verify

```bash
# Backend health (replace with your Railway domain):
curl https://mxkahoot-backend-production.up.railway.app/actuator/health
# → {"status":"UP", ...postgres and redis both UP...}

# Open the frontend:
# https://mxkahoot.vercel.app  → should load the login/register page
```

**Full game flow test:**
1. Register an account → create a quiz → Launch it → copy the PIN.
2. In a separate browser / incognito window → `/join` → enter the PIN.
3. Players should appear on the host lobby in real time (WebSocket test).
4. Start the game, play through, check the report and Export Excel button.

---

### Re-deploying after a code change

```bash
git push github main
```
Railway and Vercel both have GitHub webhooks — they rebuild and redeploy automatically
within seconds of a push.

If you only changed the **frontend**, only Vercel rebuilds. If only the **backend**,
only Railway rebuilds.

> **Note on `VITE_API_URL` / `VITE_WS_URL`:** these are baked into the JS bundle at
> build time by Vite. If you ever change your Railway backend domain, you must trigger
> a Vercel rebuild (Vercel → Deployments → Redeploy) for the new URL to take effect.

---

### Cost estimate (Railway)

| Resource | ~Usage for a demo | ~Cost/day |
|---|---|---|
| Backend service (512 MB RAM, 0.5 vCPU) | Always on | ~$0.30 |
| PostgreSQL | Minimal data | ~$0.10 |
| Redis | Minimal data | ~$0.05 |
| **Total** | | **~$0.45/day** |

The free $5/month credit covers ~10 days of continuous running.  
**Pause the backend service in Railway when not actively demoing** to stretch the credit.

---

## Prerequisites
- A machine with **Docker + Docker Compose** (a small cloud VM, or your laptop for a local demo).
- The repo cloned on that machine.

---

## Path A — Manual (one machine running Compose)

Best for: a quick demo on a VM or your own laptop.

```bash
# 1. Configure secrets + public URLs
cp .env.example .env
#    edit .env:
#      DB_PASS       -> a strong password
#      JWT_SECRET    -> openssl rand -base64 48
#      <HOST>        -> replace in CORS_ORIGINS / VITE_API_URL / VITE_WS_URL
#                       (localhost for a local demo; the VM's public IP/domain otherwise)

# 2. Build + run the whole stack
docker compose -f docker-compose.prod.yml up -d --build

# 3. Open the app
#    Frontend:  http://<HOST>:8081
#    Backend:   http://<HOST>:8080/actuator/health   -> {"status":"UP"}
```

Stop / reset:
```bash
docker compose -f docker-compose.prod.yml down          # stop
docker compose -f docker-compose.prod.yml down -v       # stop + wipe data
```

### Important config notes
- **`VITE_API_URL` / `VITE_WS_URL` are baked into the frontend at build time.** If you
  change the host, rebuild web: `docker compose -f docker-compose.prod.yml up -d --build web`.
- **`CORS_ORIGINS`** must exactly match the URL the browser loads the frontend from
  (scheme + host + port), or API calls are blocked.
- Ports are configurable: backend `8080`, frontend `WEB_PORT` (default `8081`).
- **HTTPS / WebSockets:** for a public demo put a reverse proxy (Caddy/nginx/Cloudflare
  Tunnel) in front for TLS, and use `https://`/`wss://` in the VITE_* + CORS values.
  A quick no-DNS option: `cloudflared tunnel --url http://localhost:8081` (and one for :8080).

---

## Path B — GitLab CI/CD (build images → GitLab Container Registry)

Best for: office GitLab where you can't connect external hosts. The pipeline **builds and
publishes** the images to GitLab's own registry; you then **pull & run** them on any machine
that can reach the registry.

A ready pipeline is in `.gitlab-ci.yml`:
- `build-backend` → `$CI_REGISTRY_IMAGE/backend:latest`
- `build-web`     → `$CI_REGISTRY_IMAGE/web:latest`
  (VITE_API_URL/VITE_WS_URL come from CI/CD variables — set them per environment)

Set these in **GitLab → Settings → CI/CD → Variables** before running:
| Variable        | Example                              |
|-----------------|--------------------------------------|
| `VITE_API_URL`  | `https://demo.example.com/api/v1`    |
| `VITE_WS_URL`   | `wss://demo.example.com/ws`          |

Then on the target machine:
```bash
docker login $CI_REGISTRY            # GitLab registry
docker pull  <registry>/backend:latest
docker pull  <registry>/web:latest
# run them with the same env vars as .env (DB_PASS, JWT_SECRET, CORS_ORIGINS, DB_URL, REDIS_HOST…)
# alongside a postgres:17 and redis:7.4-alpine container.
```

> The registry image push requires the office GitLab Container Registry to be enabled for
> the project (Settings → General → Visibility → Container registry).

---

## Security checklist before any shared/public demo
- [ ] Set a **fresh `JWT_SECRET`** via env (never the committed dev default).
- [ ] Strong `DB_PASS`.
- [ ] Keep the GitLab project **private**.
- [ ] Serve over **HTTPS/WSS** if anyone outside your network will use it.
