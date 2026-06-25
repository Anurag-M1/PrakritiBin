# 🌿 PrakritiBin — Delhi Waste Management Innovation Portal

> **Government of NCT of Delhi · Waste Management Innovation Challenge 2026**
> Decentralized Black Soldier Fly Bioconversion Pod — Cabinet Submission

[![Status](https://img.shields.io/badge/status-pilot%20phase-FF9933.svg)]()
[![License](https://img.shields.io/badge/license-MIT-000080.svg)]()
[![WCAG](https://img.shields.io/badge/WCAG-2.1%20AA-138808.svg)]()
[![Stack](https://img.shields.io/badge/stack-Next.js%2016%20%7C%20FastAPI%20%7C%20PostgreSQL-000080.svg)]()

---

## 📋 Overview

**PrakritiBin** is a 4×4×6 ft modular pod that uses **Black Soldier Fly (Hermetia illucens)** larvae to convert **100 kg of food waste per day** into **18 kg of high-protein larvae** (poultry/aqua feed at ₹50/kg) and **25 kg of frass** (premium organic fertilizer at ₹30/kg). The pod pays back its ₹52,000 capital cost in **8 months** and operates carbon-negative for 10+ years.

This repository contains the complete portal + research + deployment kit:
- 📄 **Master Research PDF** — all 11 phases of the cabinet challenge
- 🎨 **Cabinet Presentation Deck** — 12 slides in Delhi-Gov saffron-navy-white palette
- 🖥️ **Live Web Portal** — Next.js 16 single-page dashboard
- ⚙️ **Production Backend** — FastAPI + PostgreSQL reference implementation
- 🐳 **Deployment Kit** — Docker Compose + Nginx + certbot for VPS

---

## 🎯 The Problem

| Metric | Value |
|--------|-------|
| Delhi's MSW generation | **11,400 TPD** |
| Food waste (largest stream) | **4,400 TPD** (39% of MSW) |
| Annual MSW cost to Delhi Govt | **₹2,800 crore** |
| Landfill methane emissions | **1.4M tonnes CO₂-eq/year** |
| Legacy waste at 3 landfills | **28 million tonnes** |

Existing centralised composting (1,000 TPD capacity) serves only **23% of food waste**. The 77% gap is the precise opportunity PrakritiBin targets with decentralised, revenue-positive pods.

---

## 🏆 The Solution — PrakritiBin

### Hero Features

| # | Feature | Why it matters |
|---|---------|----------------|
| 1 | **24-Hour Conversion Cycle** | Visible mass reduction in 24 hrs — same-day demo-ready |
| 2 | **Self-Sustaining Larvae Colony** | Once seeded, the colony perpetuates indefinitely — zero restocking |
| 3 | **Dual Revenue Stream** | Larvae ₹900/day + Frass ₹750/day = ₹1,650/day gross |
| 4 | **Modular 4×4×6 ft Design** | Fits through doorways; 2-person, 4-hour install; Tata Ace transportable |
| 5 | **Carbon-Negative** | 0.19 kg CO₂-eq avoided per kg waste — carbon-credit eligible |

### Per-Pod Economics

| Metric | Value |
|--------|-------|
| Capital cost | ₹52,000 |
| Annual revenue | ₹6,02,250 |
| Annual OpEx | ₹7,200 |
| Net annual profit | ₹5,96,750 |
| Payback period | **8 months** |
| 10-year LCA | −121.8 tonnes CO₂-eq |

### City-Wide Scale (11,000 pods by March 2027)

| Metric | Value |
|--------|-------|
| Capital investment | ₹57.2 crore |
| Annual revenue | ₹662 crore |
| Annual govt savings | ₹104 crore |
| Annual net benefit | ₹760 crore |
| **Year-1 ROI** | **1,330%** |
| Break-even | 27 days (conservative 3.4 months) |
| Annual CO₂ avoided | 5.5 lakh tonnes |

---

## 📁 Repository Structure

```
prakritibin-portal/
│
├── 📄 download/                          # Cabinet-ready deliverables
│   ├── Delhi_Waste_Management_Innovation_Challenge_Master.pdf
│   │                                     # 49-page Phase 1-11 research document
│   ├── PrakritiBin_Cabinet_Deck.pptx     # 12-slide minister briefing deck
│   ├── PrakritiBin_Portal_Architecture_and_Design_System.pdf
│   │                                     # 24-page Phase 10 technical spec
│   └── portal_screenshot_*.png           # Live portal screenshots
│
├── 🖥️ src/                               # Next.js 16 frontend (live prototype)
│   ├── app/
│   │   ├── layout.tsx                    # Root layout, fonts, metadata
│   │   ├── page.tsx                      # Single-page 6-tab portal
│   │   ├── globals.css
│   │   └── api/                          # Next.js API routes (SQLite)
│   │       ├── overview/route.ts
│   │       ├── pods/route.ts
│   │       ├── simulate/route.ts
│   │       ├── pilots/route.ts
│   │       ├── tenders/route.ts
│   │       └── report/route.ts
│   ├── components/ui/                    # shadcn/ui primitives
│   ├── lib/                              # db.ts, utils.ts
│   └── hooks/
│
├── 🗄️ prisma/
│   ├── schema.prisma                     # Prototype DB schema (SQLite)
│   └── seed.ts                           # Seed 12 pods + 84 logs + pilot + tender
│
├── ⚙️ deployment/                        # Production deployment kit
│   ├── README.md                         # VPS deployment guide
│   ├── backend/                          # FastAPI + PostgreSQL reference
│   │   ├── Dockerfile
│   │   ├── requirements.txt
│   │   ├── schema.sql                    # PostgreSQL DDL + seed admin
│   │   ├── .env.example
│   │   └── app/
│   │       ├── main.py                   # FastAPI entry — 14 endpoints
│   │       ├── config.py                 # Pydantic-settings
│   │       ├── models.py                 # SQLAlchemy 2.0 ORM
│   │       ├── schemas.py                # Pydantic v2 schemas
│   │       └── database.py               # Async engine + session
│   ├── frontend/
│   │   └── Dockerfile                    # Next.js standalone build
│   ├── nginx/
│   │   ├── nginx.conf                    # Main config (rate limit, gzip, SSL)
│   │   └── conf.d/
│   │       ├── 00-http-redirect.conf     # HTTP → HTTPS + ACME challenge
│   │       └── 10-portal.conf            # HTTPS server + routing
│   └── docker/
│       ├── docker-compose.yml            # 5-service orchestration
│       └── .env.example
│
├── 📜 scripts/                           # Generation scripts
│   ├── generate_master_pdf.py            # Research PDF generator
│   └── generate_architecture_pdf.py      # Architecture PDF generator
│
├── 📊 download/slides/                   # Editable slide HTML sources
│   ├── global.css                        # Deck-wide stylesheet
│   ├── slides_brief.json                 # Slide manifest
│   └── slide_01.html … slide_12.html
│
├── package.json                          # Next.js 16 + deps
├── prisma/schema.prisma
├── tailwind.config.ts
├── tsconfig.json
├── next.config.ts
├── Caddyfile                             # Dev gateway
└── README.md                             # ← you are here
```

---

## 🚀 Quick Start

### Option A — Run the Live Portal (5 minutes)

```bash
# 1. Clone
git clone https://github.com/delhi-gov/prakritibin-portal.git
cd prakritibin-portal

# 2. Install deps
bun install           # or: npm install

# 3. Set up the database
bun run db:push        # Creates SQLite DB from prisma/schema.prisma
bunx tsx prisma/seed.ts  # Seeds 12 pods + 84 daily logs + pilot + tender

# 4. Start the dev server
bun run dev            # Serves at http://localhost:3000
```

Open `http://localhost:3000` — the portal loads with all 6 tabs pre-populated.

### Option B — Production VPS Deployment

See [`deployment/README.md`](deployment/README.md) for the complete VPS guide. Summary:

```bash
# On a 2-vCPU / 4-GB Ubuntu 22.04 VPS:
git clone https://github.com/delhi-gov/prakritibin-portal.git /opt/prakritibin
cd /opt/prakritibin/deployment

# Configure secrets
cp docker/.env.example docker/.env
cp backend/.env.example backend/.env
nano docker/.env         # Set POSTGRES_PASSWORD, DOMAIN, CONTACT_EMAIL
nano backend/.env        # Set JWT_SECRET, CORS_ORIGINS

# Get TLS cert + start services
docker compose --profile init up certbot
docker compose up -d

# Verify
curl https://prakritibin.delhi.gov.in/api/health
```

---

## 🖥️ Portal Features — 6 Tabs

### 1. Overview
Hero stat cards (Pods Deployed, Waste Processed, Revenue Generated, CO₂ Avoided) · Pods by Site Type & District distribution bars · 3-Ward Pilot Status callout · Top 5 Pods table.

### 2. Innovation
4-zone pod architecture diagram (Feed Tray, Nursery, Migration Ramp, Frass Drawer) · 5 hero feature cards · Top-5 BOM · Per-pod economics breakdown.

### 3. Pods
Filterable list of all deployed pods (filter by site type + status) · Per-pod metrics: waste, revenue, larvae, CO₂ · Operator contact info · Status badges.

### 4. Simulator
Interactive waste-reduction simulator with two sliders (pods 1–11,000, days 1–3,650) · Live financial model (CapEx, OpEx, Revenue, ROI, Break-even) · Cumulative impact bar chart.

### 5. Pilot Planner
Form to create new pilot deployments · List of existing pilots with budget/spent progress · Active tenders list with publish/close dates.

### 6. Reports
One-click JSON implementation report generation · Copy/Download buttons · Cabinet Presentation Structure reference for the 12-slide PPTX.

---

## 🛠️ Tech Stack

### Frontend
| Tech | Version | Purpose |
|------|---------|---------|
| **Next.js** | 16 (App Router) | SSR + API routes |
| **TypeScript** | 5 (strict) | Type safety |
| **Tailwind CSS** | 4 | Styling |
| **shadcn/ui** | New York | Component library |
| **lucide-react** | latest | Icons |
| **sonner** | latest | Toast notifications |
| **Prisma ORM** | 6 | Database client (prototype) |

### Backend (Production Reference)
| Tech | Version | Purpose |
|------|---------|---------|
| **FastAPI** | 0.115 | Async API framework |
| **Pydantic** | v2 | Schema validation |
| **SQLAlchemy** | 2.0 (async) | ORM |
| **asyncpg** | 0.30 | PostgreSQL driver |
| **python-jose** | 3.3 | JWT auth |
| **passlib** | 1.7 (bcrypt) | Password hashing |
| **uvicorn** | 0.34 | ASGI server |

### Infrastructure
| Tech | Version | Purpose |
|------|---------|---------|
| **PostgreSQL** | 16 | Production database |
| **Nginx** | 1.27 | Reverse proxy + TLS + rate limit |
| **Docker** | 24+ | Containerisation |
| **Docker Compose** | v2 | Orchestration |
| **certbot** | latest | Let's Encrypt TLS |

---

## 🗄️ Database Schema

Six tables power the portal:

| Table | Pilot scale | City-wide scale | Purpose |
|-------|-------------|-----------------|---------|
| `pods` | 12 | 11,000 | Master pod registry |
| `daily_logs` | 84 | ~28M (3 yr) | Per-pod daily operations |
| `pilots` | 1 | ~50 | Pilot deployment registry |
| `tenders` | 1 | ~20 | Procurement tenders |
| `users` | 1 | ~500 | Auth + RBAC |
| `impact_reports` | 1 | ~200 | Generated quarterly reports |

Full PostgreSQL DDL: [`deployment/backend/schema.sql`](deployment/backend/schema.sql)
Prisma schema (prototype): [`prisma/schema.prisma`](prisma/schema.prisma)

---

## 🔌 API Reference

| Method | Endpoint | Purpose | Auth |
|--------|----------|---------|------|
| GET | `/api/health` | Service health check | None |
| GET | `/api/overview` | Portal-wide dashboard stats | None |
| GET | `/api/pods` | List pods (filter by type/status) | None |
| POST | `/api/pods` | Create new pod | admin/officer |
| GET | `/api/pilots` | List all pilots | None |
| POST | `/api/pilots` | Create new pilot | admin/officer |
| GET | `/api/tenders` | List active tenders | None |
| GET | `/api/simulate` | Run waste-reduction simulation | None |
| GET | `/api/report` | Generate implementation report | admin/officer |
| POST | `/api/auth/login` | Login (email + password) | None |
| GET | `/api/auth/me` | Get current user profile | Bearer |
| GET | `/api/docs` | Swagger UI | IP allowlist |

Full OpenAPI 3.1 spec auto-generated at `/api/openapi.json` when running the FastAPI backend.

---

## 🎨 Design System

### Palette — Delhi Government Official

| Token | Hex | Role |
|-------|-----|------|
| `--bg` | `#FFFFFF` | Page background |
| `--primary` (navy) | `#000080` | Headings, primary buttons |
| `--accent` (saffron) | `#FF9933` | Stats, accents, India-flag colour |
| `--green` (India) | `#138808` | Environmental metrics, success |
| `--text` | `#1A1A2E` | Body text |
| `--text-muted` | `#5C5C7A` | Captions, meta |

### Typography

- **Headings**: Playfair Display (700/900) — editorial gravitas
- **Body**: Inter (400/500/600/700) — readability
- **Mono**: JetBrains Mono — code blocks

### Accessibility — WCAG 2.1 AA

The portal complies with WCAG 2.1 AA per the Guidelines for Indian Government Websites (GIGW) 3.0:
- ✓ Text contrast ≥ 4.5:1 (normal), 3:1 (large)
- ✓ All functionality keyboard-accessible
- ✓ Semantic HTML (header, main, footer, section, table)
- ✓ ARIA roles on tabs, dialogs, alerts
- ✓ Mobile touch targets ≥ 44px
- ✓ Language declared (`<html lang="en">`)
- ✓ Resizable to 200% without loss

---

## 📊 Verification & Testing

### Live Prototype Verification
All 6 tabs and 6 API endpoints were verified end-to-end with agent-browser:
- ✓ Overview tab loads with 12 pods, 34.4K kg waste, ₹5.68L revenue, 6.5K kg CO₂
- ✓ Simulator updates live at 11,000 pods × 365 days (city-wide scale)
- ✓ Pilot Planner form submission creates new pilot in DB
- ✓ Report generator produces complete JSON with executive summary
- ✓ All filter combinations work on Pods tab
- ✓ Existing pilots and tenders render with full details

Screenshots in [`download/`](download/):
- `portal_screenshot_overview.png`
- `portal_screenshot_innovation.png`
- `portal_screenshot_simulator.png`
- `portal_screenshot_pilot.png`
- `portal_screenshot_reports.png`

---

## 🚢 Deployment Roadmap

### Phase 1 — Pilot (July 2026, 30 days)
- **3 pods** across 3 wards (Connaught Place, Lajpat Nagar, Sarita Vihar)
- **Cost**: ₹3.2 lakh (incl. ops + audit)
- **Outcome**: 4.5 tonnes waste processed; payback validated

### Phase 2 — Validation (Aug–Sep 2026, 30 days)
- **30 pods** across 10 wards
- **Cost**: ₹32 lakh
- **Outcome**: 90 tonnes waste; 5 site types validated

### Phase 3 — Tender (Oct 2026–Feb 2027, 90 days)
- **250 pods** via NDMC tender
- **Cost**: ₹1.5 crore (tendered)
- **Outcome**: 25 TPD processing capacity

### Phase 4 — City-Wide (by March 2027)
- **11,000 pods** across Delhi NCR
- **Cost**: ₹57 crore capital + ₹20 crore training + ops
- **Outcome**: 1,100 TPD food waste diverted; ₹662 Cr annual revenue; 5.5L tonnes CO₂-eq avoided

---

## 🛡️ Security

- **TLS 1.3** enforced; HTTP/2; HSTS preload
- **JWT auth** with HS256 + 32-char secret; 24-hour expiry
- **bcrypt** password hashing (12 rounds)
- **Rate limiting**: 30 r/s on `/api/`, 5 r/min on `/api/auth/`
- **CORS** restricted to `prakritibin.delhi.gov.in`
- **SQL injection** prevented by parameterised queries
- **XSS** prevented by Next.js auto-escaping
- **Security headers**: X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy
- **API docs** IP-restricted to Delhi Gov intranet in production

---

## 🤝 Contributing

This is a government project. Contributions are accepted via pull request after review by the Department of Environment, GNCTD.

### Development Setup
```bash
bun install
bun run db:push
bunx tsx prisma/seed.ts
bun run dev
bun run lint      # ESLint check
```

### Code Style
- TypeScript strict mode
- ESLint + Prettier
- Conventional commits (`feat:`, `fix:`, `docs:`, `chore:`, `refactor:`)
- All API responses follow `{ ok: boolean, data?: T, error?: string }`

---

## 📜 License

**MIT License** — Government of NCT of Delhi, Department of Environment, Forest & Wildlife.

Copyright © 2026 Government of NCT of Delhi. All rights reserved.

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND.

---

## 📞 Contact

| Role | Contact |
|------|---------|
| **Department** | Department of Environment, Forest & Wildlife, GNCTD |
| **IT Cell** | it-cell@delhi.gov.in |
| **Portal** | https://prakritibin.delhi.gov.in (production) |
| **Status** | https://status.prakritibin.delhi.gov.in |

---

## 🙏 Acknowledgements

- **ICAR — Central Institute of Fisheries Education** for BSF biology research
- **Krishi Vigyan Kendras** for BSF starter colonies
- **Municipal Corporation of Delhi (MCD)** for site identification
- **New Delhi Municipal Council (NDMC)** for tender support
- **Delhi Pollution Control Committee (DPCC)** for regulatory guidance
- **NITI Aayog** for waste-management working papers
- **Central Pollution Control Board (CPCB)** for waste data

---

<div align="center">

**स्वच्छ दिल्ली · स्वच्छ भारत · Clean Delhi · Clean India**

🇮🇳 Government of NCT of Delhi · 2026 🇮🇳

</div>
