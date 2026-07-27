# Deploying MxKahoot (demo)

MxKahoot is a full stack: **React (static)** + **Spring Boot** + **PostgreSQL** + **Redis**,
with **WebSockets** for live gameplay. It can't run on static-only hosting (e.g. GitLab
Pages) — it needs a machine that runs containers. Two supported paths below.

Production images are verified building & running via `docker-compose.prod.yml`.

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
