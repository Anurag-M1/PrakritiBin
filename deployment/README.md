# PrakritiBin Portal — Deployment Guide

Production VPS deployment for the **Government of NCT of Delhi** — PrakritiBin Portal.

## 📋 Stack

| Layer       | Technology                                    |
|-------------|-----------------------------------------------|
| Frontend    | Next.js 16 + TypeScript + Tailwind + shadcn/ui |
| Backend     | FastAPI 0.115 + Pydantic v2 + async SQLAlchemy |
| Database    | PostgreSQL 16                                 |
| Reverse proxy | Nginx 1.27 (TLS, rate-limit, caching)       |
| TLS         | Let's Encrypt via certbot                     |
| Orchestration | Docker Compose                              |

## 🖥️ VPS Requirements

- **OS**: Ubuntu 22.04 LTS or Debian 12
- **CPU**: 2 vCPU minimum (4 recommended)
- **RAM**: 4 GB minimum (8 GB recommended)
- **Disk**: 40 GB SSD
- **Network**: Public IP, ports 80 + 443 open
- **Domain**: `prakritibin.delhi.gov.in` (or substitute) pointed to VPS IP

## 🚀 First-time Deployment

```bash
# 1. SSH into VPS
ssh root@your-vps-ip

# 2. Install Docker + Docker Compose
apt update && apt install -y docker.io docker-compose-plugin git

# 3. Clone the deployment directory
git clone <your-repo> /opt/prakritibin
cd /opt/prakritibin/deployment

# 4. Configure secrets
cp docker/.env.example docker/.env
cp backend/.env.example backend/.env
nano docker/.env          # Set POSTGRES_PASSWORD, DOMAIN, CONTACT_EMAIL
nano backend/.env         # Set JWT_SECRET, CORS_ORIGINS

# 5. Generate strong secrets
openssl rand -base64 32   # Use for JWT_SECRET
openssl rand -base64 24   # Use for POSTGRES_PASSWORD

# 6. Get initial TLS certificate
docker compose --profile init up certbot

# 7. Start all services
docker compose up -d

# 8. Verify
curl https://prakritibin.delhi.gov.in/api/health
docker compose ps
docker compose logs -f --tail=50
```

## 🔁 Routine Operations

```bash
# View live logs
docker compose logs -f backend
docker compose logs -f nginx

# Restart a service
docker compose restart backend

# Apply schema changes (after editing backend/schema.sql)
docker compose exec db psql -U prakritibin -d prakritibin -f /docker-entrypoint-initdb.d/01-schema.sql

# Backup database
docker compose exec db pg_dump -U prakritibin prakritibin | gzip > backup_$(date +%Y%m%d).sql.gz

# Restore database
gunzip -c backup_20260625.sql.gz | docker compose exec -T db psql -U prakritibin prakritibin

# Update to new version
cd /opt/prakritibin
git pull
cd deployment
docker compose build
docker compose up -d
```

## 🛡️ Security Notes

1. **Change default admin password** on first login: `admin@prakritibin.delhi.gov.in` / `ChangeMe!2026`
2. **Firewall**: Enable `ufw` — allow only ports 22, 80, 443
3. **Fail2ban**: Install to block SSH brute-force
4. **Backups**: Schedule nightly DB backups via cron, retain 30 days
5. **TLS**: Certbot auto-renews via the sidecar container
6. **Rate limits**: Nginx enforces 30 r/s on `/api/`, 5 r/min on `/api/auth/`
7. **Secrets**: Never commit `.env` files to git. Use Docker secrets or Vault for production
8. **Audit**: Enable PostgreSQL slow-query logging; review nginx access logs weekly

## 📊 Monitoring

Recommended: set up Prometheus + Grafana with these metrics:
- `prakritibin_pods_total{status="active"}` — active pod count
- `prakritibin_waste_processed_kg_total` — cumulative waste processed
- `prakritibin_revenue_inr_total` — cumulative revenue
- `nginx_requests_total{status=~"2.."}` — successful requests
- `postgresql_connections{state="active"}` — DB connection usage

## 🔧 Folder Structure

```
deployment/
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── schema.sql          # PostgreSQL schema + seed admin
│   ├── .env.example
│   └── app/
│       ├── __init__.py
│       ├── main.py         # FastAPI entry — all routes
│       ├── config.py       # Settings (env-driven)
│       ├── models.py       # SQLAlchemy ORM
│       ├── schemas.py      # Pydantic v2 schemas
│       └── database.py     # Async session
├── frontend/
│   └── Dockerfile          # Next.js standalone build
├── nginx/
│   ├── nginx.conf          # Main config (rate limits, gzip, SSL)
│   └── conf.d/
│       ├── 00-http-redirect.conf
│       └── 10-portal.conf  # HTTPS server + routing
└── docker/
    ├── docker-compose.yml
    └── .env.example
```

## 🆘 Troubleshooting

| Symptom | Likely cause | Fix |
|---------|-------------|-----|
| 502 Bad Gateway | Backend not ready | `docker compose logs backend` — check DB connection |
| 504 Gateway Timeout | Slow DB query | Check `pg_stat_activity`; add indexes |
| TLS cert expired | Certbot failed | `docker compose logs certbot`; renew manually |
| High CPU | Too few backend workers | Edit `Dockerfile`: `--workers 8` |
| DB connection pool exhausted | Too many concurrent requests | Increase `DB_POOL_SIZE` in `backend/.env` |

## 📞 Support

- **IT Cell, Department of Environment, GNCTD**: it-cell@delhi.gov.in
- **On-call engineer**: see ops runbook
- **Status page**: https://status.prakritibin.delhi.gov.in (configure separately)
