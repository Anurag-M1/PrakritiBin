-- PrakritiBin Portal — PostgreSQL schema (for FastAPI + SQLAlchemy backend)
-- Run on a fresh database before starting the API service.
-- Mirrors the SQLAlchemy models in app/models.py.

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─── Users (auth + RBAC) ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    id              VARCHAR(32) PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    email           VARCHAR(256) UNIQUE NOT NULL,
    name            VARCHAR(128),
    role            VARCHAR(16) NOT NULL DEFAULT 'officer'
                    CHECK (role IN ('admin', 'officer', 'operator', 'minister')),
    hashed_password VARCHAR(256) NOT NULL,
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS ix_users_email ON users(email);

-- ─── Pods ───────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS pods (
    id                VARCHAR(32) PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    pod_code          VARCHAR(32) UNIQUE NOT NULL,
    site_name         VARCHAR(256) NOT NULL,
    site_type         VARCHAR(32) NOT NULL
                      CHECK (site_type IN ('school','market','residential','commercial','public','municipal')),
    ward              VARCHAR(16) NOT NULL,
    district          VARCHAR(64) NOT NULL,
    capacity_kg_day   INTEGER NOT NULL CHECK (capacity_kg_day > 0),
    installed_date    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    status            VARCHAR(16) NOT NULL DEFAULT 'active'
                      CHECK (status IN ('active','idle','maintenance','decommissioned')),
    operator_name     VARCHAR(128),
    operator_phone    VARCHAR(16),
    lat               DOUBLE PRECISION,
    lng               DOUBLE PRECISION,
    total_waste_kg    DOUBLE PRECISION NOT NULL DEFAULT 0,
    total_larvae_kg   DOUBLE PRECISION NOT NULL DEFAULT 0,
    total_frass_kg    DOUBLE PRECISION NOT NULL DEFAULT 0,
    total_co2_avoided DOUBLE PRECISION NOT NULL DEFAULT 0,
    total_revenue_inr DOUBLE PRECISION NOT NULL DEFAULT 0,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS ix_pods_pod_code ON pods(pod_code);
CREATE INDEX IF NOT EXISTS ix_pods_site_type ON pods(site_type);
CREATE INDEX IF NOT EXISTS ix_pods_ward ON pods(ward);
CREATE INDEX IF NOT EXISTS ix_pods_status ON pods(status);

-- ─── Daily Logs ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS daily_logs (
    id                  VARCHAR(32) PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    pod_id              VARCHAR(32) NOT NULL REFERENCES pods(id) ON DELETE CASCADE,
    date                TIMESTAMPTZ NOT NULL,
    waste_input_kg      DOUBLE PRECISION NOT NULL,
    larvae_harvested_kg DOUBLE PRECISION NOT NULL,
    frass_collected_kg  DOUBLE PRECISION NOT NULL,
    revenue_inr         DOUBLE PRECISION NOT NULL,
    co2_avoided_kg      DOUBLE PRECISION NOT NULL,
    operator_notes      TEXT,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS ix_daily_logs_pod_id ON daily_logs(pod_id);
CREATE INDEX IF NOT EXISTS ix_daily_logs_date ON daily_logs(date);
CREATE INDEX IF NOT EXISTS ix_daily_logs_pod_date ON daily_logs(pod_id, date);

-- ─── Pilots ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS pilots (
    id           VARCHAR(32) PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    pilot_code   VARCHAR(32) UNIQUE NOT NULL,
    name         VARCHAR(256) NOT NULL,
    start_date   TIMESTAMPTZ NOT NULL,
    end_date     TIMESTAMPTZ,
    status       VARCHAR(16) NOT NULL DEFAULT 'planned'
                 CHECK (status IN ('planned','active','completed','cancelled')),
    budget_inr   INTEGER NOT NULL CHECK (budget_inr > 0),
    spent_inr    INTEGER NOT NULL DEFAULT 0,
    ward_count   INTEGER NOT NULL CHECK (ward_count > 0),
    pod_count    INTEGER NOT NULL CHECK (pod_count > 0),
    notes        TEXT,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS ix_pilots_pilot_code ON pilots(pilot_code);

-- ─── Tenders ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS tenders (
    id            VARCHAR(32) PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    tender_code   VARCHAR(32) UNIQUE NOT NULL,
    title         VARCHAR(512) NOT NULL,
    description   TEXT NOT NULL,
    pod_count     INTEGER NOT NULL,
    value_inr     INTEGER NOT NULL,
    status        VARCHAR(16) NOT NULL DEFAULT 'draft'
                  CHECK (status IN ('draft','published','awarded','closed')),
    publish_date  TIMESTAMPTZ,
    close_date    TIMESTAMPTZ,
    awardee       VARCHAR(256),
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS ix_tenders_tender_code ON tenders(tender_code);

-- ─── Impact Reports ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS impact_reports (
    id                  VARCHAR(32) PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    report_code         VARCHAR(64) UNIQUE NOT NULL,
    period              VARCHAR(32) NOT NULL,
    total_pods          INTEGER NOT NULL,
    total_waste_kg      DOUBLE PRECISION NOT NULL,
    total_larvae_kg     DOUBLE PRECISION NOT NULL,
    total_frass_kg      DOUBLE PRECISION NOT NULL,
    total_co2_avoided   DOUBLE PRECISION NOT NULL,
    total_revenue_inr   DOUBLE PRECISION NOT NULL,
    total_savings_inr   DOUBLE PRECISION NOT NULL,
    notes               TEXT,
    generated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS ix_impact_reports_report_code ON impact_reports(report_code);

-- ─── Seed: default admin user (CHANGE PASSWORD IMMEDIATELY) ─────
-- Password hash for "ChangeMe!2026" — replace with bcrypt hash in production.
INSERT INTO users (email, name, role, hashed_password)
VALUES ('admin@prakritibin.delhi.gov.in', 'Portal Admin', 'admin',
        '$2b$12$LJ3m4ys3LzJXEB7dPM8SYuMUKBrJZGM9Kk3J3qX9Pu8K2W0bQ8XVC')
ON CONFLICT (email) DO NOTHING;
