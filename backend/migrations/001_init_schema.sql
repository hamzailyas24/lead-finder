-- ============================================================
-- Lead Finder — Initial PostgreSQL Schema
-- Run with: psql "$DATABASE_URL" -f migrations/001_init_schema.sql
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ------------------------------------------------------------
-- users
-- ------------------------------------------------------------
CREATE TABLE users (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email           VARCHAR(255) NOT NULL UNIQUE,
    password_hash   VARCHAR(255) NOT NULL,
    full_name       VARCHAR(255),
    role            VARCHAR(20) NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_users_email ON users(email);

-- ------------------------------------------------------------
-- searches
-- ------------------------------------------------------------
CREATE TABLE searches (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    country         VARCHAR(120) NOT NULL,
    city            VARCHAR(120) NOT NULL,
    latitude        DOUBLE PRECISION,
    longitude       DOUBLE PRECISION,
    radius_meters   INTEGER NOT NULL DEFAULT 5000,
    categories      TEXT[] NOT NULL DEFAULT '{}',
    filters         JSONB NOT NULL DEFAULT '{}',
    result_count    INTEGER NOT NULL DEFAULT 0,
    status          VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','running','completed','failed')),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_searches_user_id ON searches(user_id);
CREATE INDEX idx_searches_city ON searches(city);
CREATE INDEX idx_searches_created_at ON searches(created_at DESC);

-- ------------------------------------------------------------
-- businesses
-- ------------------------------------------------------------
CREATE TABLE businesses (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    search_id               UUID REFERENCES searches(id) ON DELETE SET NULL,
    osm_id                  VARCHAR(64),
    osm_type                VARCHAR(20),
    name                    VARCHAR(255) NOT NULL,
    category                VARCHAR(100) NOT NULL,
    address                 TEXT,
    city                    VARCHAR(120),
    country                 VARCHAR(120),
    latitude                DOUBLE PRECISION,
    longitude               DOUBLE PRECISION,
    website                 VARCHAR(500),
    email                   VARCHAR(255),
    phone                   VARCHAR(50),
    whatsapp                VARCHAR(50),
    facebook_url            VARCHAR(500),
    instagram_url           VARCHAR(500),
    linkedin_url            VARCHAR(500),
    google_rating           NUMERIC(2,1),
    reviews_count           INTEGER DEFAULT 0,
    opening_hours           TEXT,
    description             TEXT,
    owner_name              VARCHAR(255),
    company_size_estimate   VARCHAR(50),
    years_in_business       INTEGER,
    has_website              BOOLEAN DEFAULT FALSE,
    website_mobile_friendly  BOOLEAN,
    has_android_app          BOOLEAN DEFAULT FALSE,
    has_ios_app               BOOLEAN DEFAULT FALSE,
    google_play_url          VARCHAR(500),
    apple_store_url          VARCHAR(500),
    raw_osm_tags             JSONB,
    created_at               TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at               TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (osm_id, osm_type)
);
CREATE INDEX idx_businesses_search_id ON businesses(search_id);
CREATE INDEX idx_businesses_category ON businesses(category);
CREATE INDEX idx_businesses_city ON businesses(city);
CREATE INDEX idx_businesses_location ON businesses(latitude, longitude);
CREATE INDEX idx_businesses_name_trgm ON businesses USING gin (name gin_trgm_ops);
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- ------------------------------------------------------------
-- lead_scores
-- ------------------------------------------------------------
CREATE TABLE lead_scores (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id         UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    score               INTEGER NOT NULL CHECK (score BETWEEN 0 AND 100),
    tier                VARCHAR(30) NOT NULL, -- Excellent Lead / High Priority / Medium / Low
    factors             JSONB NOT NULL DEFAULT '{}', -- breakdown of each scoring factor
    estimated_revenue   NUMERIC(12,2),
    reasons             TEXT[] DEFAULT '{}',
    computed_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (business_id)
);
CREATE INDEX idx_lead_scores_score ON lead_scores(score DESC);
CREATE INDEX idx_lead_scores_business_id ON lead_scores(business_id);

-- ------------------------------------------------------------
-- saved_leads
-- ------------------------------------------------------------
CREATE TABLE saved_leads (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    business_id     UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    status          VARCHAR(30) NOT NULL DEFAULT 'New' CHECK (
                        status IN ('New','Contacted','Interested','Meeting Scheduled','Proposal Sent','Closed Won','Closed Lost')
                    ),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (user_id, business_id)
);
CREATE INDEX idx_saved_leads_user_id ON saved_leads(user_id);
CREATE INDEX idx_saved_leads_status ON saved_leads(status);

-- ------------------------------------------------------------
-- notes
-- ------------------------------------------------------------
CREATE TABLE notes (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    saved_lead_id   UUID NOT NULL REFERENCES saved_leads(id) ON DELETE CASCADE,
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content         TEXT NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_notes_saved_lead_id ON notes(saved_lead_id);

-- ------------------------------------------------------------
-- exports
-- ------------------------------------------------------------
CREATE TABLE exports (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    search_id       UUID REFERENCES searches(id) ON DELETE SET NULL,
    format          VARCHAR(10) NOT NULL CHECK (format IN ('csv','xlsx','pdf','json')),
    file_path       VARCHAR(500),
    record_count    INTEGER NOT NULL DEFAULT 0,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_exports_user_id ON exports(user_id);

-- ------------------------------------------------------------
-- outreach_messages
-- ------------------------------------------------------------
CREATE TABLE outreach_messages (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id     UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    channel         VARCHAR(20) NOT NULL CHECK (channel IN ('email','linkedin','whatsapp','call_script','follow_up_email')),
    subject         VARCHAR(255),
    content         TEXT NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_outreach_business_id ON outreach_messages(business_id);
CREATE INDEX idx_outreach_user_id ON outreach_messages(user_id);

-- ------------------------------------------------------------
-- activity_logs
-- ------------------------------------------------------------
CREATE TABLE activity_logs (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID REFERENCES users(id) ON DELETE SET NULL,
    action          VARCHAR(100) NOT NULL,
    entity_type     VARCHAR(50),
    entity_id       UUID,
    metadata        JSONB DEFAULT '{}',
    ip_address      VARCHAR(64),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_activity_logs_user_id ON activity_logs(user_id);
CREATE INDEX idx_activity_logs_created_at ON activity_logs(created_at DESC);

-- ------------------------------------------------------------
-- updated_at trigger helper
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_businesses_updated_at BEFORE UPDATE ON businesses
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_saved_leads_updated_at BEFORE UPDATE ON saved_leads
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
