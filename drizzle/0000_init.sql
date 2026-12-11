-- Beekeeping Direct: initial schema.
-- Hand-written (drizzle-kit's native esbuild binary is blocked on the dev
-- machine). Keep in step with src/db/schema.ts. Money is stored in minor
-- units (pence/cents) as integers.

-- ---------------------------------------------------------------------------
-- Accounts (Better Auth core tables + admin plugin fields)
-- ---------------------------------------------------------------------------

CREATE TABLE "user" (
  "id" text PRIMARY KEY,
  "name" text NOT NULL,
  "email" text NOT NULL UNIQUE,
  "email_verified" boolean NOT NULL DEFAULT false,
  "image" text,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now(),
  -- customer | trade | manufacturer | admin
  "role" text NOT NULL DEFAULT 'customer',
  "banned" boolean DEFAULT false,
  "ban_reason" text,
  "ban_expires" timestamptz
);

CREATE TABLE "session" (
  "id" text PRIMARY KEY,
  "expires_at" timestamptz NOT NULL,
  "token" text NOT NULL UNIQUE,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL,
  "ip_address" text,
  "user_agent" text,
  "user_id" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
  "impersonated_by" text
);
CREATE INDEX "session_user_idx" ON "session" ("user_id");

CREATE TABLE "account" (
  "id" text PRIMARY KEY,
  "account_id" text NOT NULL,
  "provider_id" text NOT NULL,
  "user_id" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
  "access_token" text,
  "refresh_token" text,
  "id_token" text,
  "access_token_expires_at" timestamptz,
  "refresh_token_expires_at" timestamptz,
  "scope" text,
  "password" text,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL
);
CREATE INDEX "account_user_idx" ON "account" ("user_id");

CREATE TABLE "verification" (
  "id" text PRIMARY KEY,
  "identifier" text NOT NULL,
  "value" text NOT NULL,
  "expires_at" timestamptz NOT NULL,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX "verification_identifier_idx" ON "verification" ("identifier");

-- ---------------------------------------------------------------------------
-- Companies: B2B trade buyers and manufacturers
-- ---------------------------------------------------------------------------

CREATE TABLE "company" (
  "id" text PRIMARY KEY,
  -- trade | manufacturer
  "kind" text NOT NULL,
  "name" text NOT NULL,
  "registration_number" text,
  "tax_number" text,
  "market" text NOT NULL,
  "website" text,
  "phone" text,
  "address" jsonb,
  -- pending | approved | rejected | suspended
  "status" text NOT NULL DEFAULT 'pending',
  -- Pay-on-invoice terms for approved trade accounts; null = card only.
  "invoice_terms_days" integer,
  "credit_limit_minor" integer,
  "notes" text,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "reviewed_at" timestamptz,
  "reviewed_by" text REFERENCES "user"("id") ON DELETE SET NULL
);
CREATE INDEX "company_kind_status_idx" ON "company" ("kind", "status");

CREATE TABLE "company_member" (
  "company_id" text NOT NULL REFERENCES "company"("id") ON DELETE CASCADE,
  "user_id" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
  -- owner | staff
  "role" text NOT NULL DEFAULT 'owner',
  "created_at" timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY ("company_id", "user_id")
);
CREATE INDEX "company_member_user_idx" ON "company_member" ("user_id");

-- ---------------------------------------------------------------------------
-- Catalogue
-- ---------------------------------------------------------------------------

CREATE TABLE "product" (
  "id" text PRIMARY KEY,
  "slug" text NOT NULL UNIQUE,
  "manufacturer_id" text REFERENCES "company"("id") ON DELETE SET NULL,
  -- draft | pending_review | live | archived
  "status" text NOT NULL DEFAULT 'draft',
  -- { en, de, fr }
  "name" jsonb NOT NULL,
  "description" jsonb,
  "specs" jsonb,
  "tags" text[] NOT NULL DEFAULT '{}',
  "photo" text,
  "layers" integer,
  "made_to_measure" boolean NOT NULL DEFAULT false,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX "product_manufacturer_idx" ON "product" ("manufacturer_id");
CREATE INDEX "product_status_idx" ON "product" ("status");

CREATE TABLE "product_variant" (
  "id" text PRIMARY KEY,
  "product_id" text NOT NULL REFERENCES "product"("id") ON DELETE CASCADE,
  "sku" text NOT NULL UNIQUE,
  "size" text,
  "colour" text,
  "stock" integer NOT NULL DEFAULT 0
);
CREATE INDEX "product_variant_product_idx" ON "product_variant" ("product_id");

-- Retail and trade price per currency.
CREATE TABLE "product_price" (
  "product_id" text NOT NULL REFERENCES "product"("id") ON DELETE CASCADE,
  -- GBP | USD | EUR
  "currency" text NOT NULL,
  "retail_minor" integer NOT NULL,
  "trade_minor" integer,
  PRIMARY KEY ("product_id", "currency")
);

-- Trade quantity breaks: unit price from min_qty upwards.
CREATE TABLE "price_tier" (
  "product_id" text NOT NULL REFERENCES "product"("id") ON DELETE CASCADE,
  "currency" text NOT NULL,
  "min_qty" integer NOT NULL,
  "unit_minor" integer NOT NULL,
  PRIMARY KEY ("product_id", "currency", "min_qty")
);

-- ---------------------------------------------------------------------------
-- Orders, fulfilment and made-to-measure production
-- ---------------------------------------------------------------------------

CREATE TABLE "order" (
  "id" text PRIMARY KEY,
  "number" serial UNIQUE,
  "user_id" text REFERENCES "user"("id") ON DELETE SET NULL,
  "company_id" text REFERENCES "company"("id") ON DELETE SET NULL,
  -- b2c | b2b
  "channel" text NOT NULL,
  "market" text NOT NULL,
  "currency" text NOT NULL,
  -- pending_payment | paid | on_invoice | in_production | part_dispatched | dispatched | delivered | cancelled
  "status" text NOT NULL DEFAULT 'pending_payment',
  -- card | invoice
  "payment_method" text NOT NULL,
  "invoice_due_at" timestamptz,
  "subtotal_minor" integer NOT NULL,
  "shipping_minor" integer NOT NULL DEFAULT 0,
  "tax_minor" integer NOT NULL DEFAULT 0,
  "total_minor" integer NOT NULL,
  "email" text NOT NULL,
  "shipping_address" jsonb NOT NULL,
  "billing_address" jsonb,
  "purchase_order_ref" text,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX "order_user_idx" ON "order" ("user_id");
CREATE INDEX "order_company_idx" ON "order" ("company_id");
CREATE INDEX "order_status_idx" ON "order" ("status");

CREATE TABLE "order_item" (
  "id" text PRIMARY KEY,
  "order_id" text NOT NULL REFERENCES "order"("id") ON DELETE CASCADE,
  "product_id" text REFERENCES "product"("id") ON DELETE SET NULL,
  "variant_id" text REFERENCES "product_variant"("id") ON DELETE SET NULL,
  "manufacturer_id" text REFERENCES "company"("id") ON DELETE SET NULL,
  -- Snapshot so the order stays readable if the product changes.
  "name" text NOT NULL,
  "sku" text,
  "qty" integer NOT NULL,
  "unit_minor" integer NOT NULL
);
CREATE INDEX "order_item_order_idx" ON "order_item" ("order_id");
CREATE INDEX "order_item_manufacturer_idx" ON "order_item" ("manufacturer_id");

CREATE TABLE "shipment" (
  "id" text PRIMARY KEY,
  "order_id" text NOT NULL REFERENCES "order"("id") ON DELETE CASCADE,
  "manufacturer_id" text REFERENCES "company"("id") ON DELETE SET NULL,
  "carrier" text,
  "tracking_number" text,
  "item_ids" text[] NOT NULL DEFAULT '{}',
  "shipped_at" timestamptz NOT NULL DEFAULT now(),
  "created_by" text REFERENCES "user"("id") ON DELETE SET NULL
);
CREATE INDEX "shipment_order_idx" ON "shipment" ("order_id");

CREATE TABLE "production_job" (
  "id" text PRIMARY KEY,
  "order_item_id" text NOT NULL UNIQUE REFERENCES "order_item"("id") ON DELETE CASCADE,
  "manufacturer_id" text REFERENCES "company"("id") ON DELETE SET NULL,
  -- { chest, waist, hips, inseam, height, ... } in cm
  "measurements" jsonb NOT NULL,
  -- received | cutting | sewing | quality_check | ready | dispatched
  "status" text NOT NULL DEFAULT 'received',
  "notes" text,
  "due_at" timestamptz,
  "updated_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX "production_job_manufacturer_idx" ON "production_job" ("manufacturer_id", "status");

-- ---------------------------------------------------------------------------
-- B2B quotes
-- ---------------------------------------------------------------------------

CREATE TABLE "quote" (
  "id" text PRIMARY KEY,
  "number" serial UNIQUE,
  "company_id" text REFERENCES "company"("id") ON DELETE SET NULL,
  "user_id" text REFERENCES "user"("id") ON DELETE SET NULL,
  "contact_name" text NOT NULL,
  "contact_email" text NOT NULL,
  "organisation" text,
  "market" text NOT NULL,
  "currency" text NOT NULL,
  "message" text NOT NULL,
  -- new | assigned | quoted | accepted | declined | expired
  "status" text NOT NULL DEFAULT 'new',
  "manufacturer_id" text REFERENCES "company"("id") ON DELETE SET NULL,
  "valid_until" timestamptz,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX "quote_status_idx" ON "quote" ("status");
CREATE INDEX "quote_manufacturer_idx" ON "quote" ("manufacturer_id");

CREATE TABLE "quote_line" (
  "id" text PRIMARY KEY,
  "quote_id" text NOT NULL REFERENCES "quote"("id") ON DELETE CASCADE,
  "product_id" text REFERENCES "product"("id") ON DELETE SET NULL,
  "description" text NOT NULL,
  "qty" integer NOT NULL,
  "unit_minor" integer
);
CREATE INDEX "quote_line_quote_idx" ON "quote_line" ("quote_id");

CREATE TABLE "quote_message" (
  "id" text PRIMARY KEY,
  "quote_id" text NOT NULL REFERENCES "quote"("id") ON DELETE CASCADE,
  "author_id" text REFERENCES "user"("id") ON DELETE SET NULL,
  "body" text NOT NULL,
  "created_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX "quote_message_quote_idx" ON "quote_message" ("quote_id");

-- ---------------------------------------------------------------------------
-- Audit trail for admin and manufacturer actions
-- ---------------------------------------------------------------------------

CREATE TABLE "audit_log" (
  "id" text PRIMARY KEY,
  "actor_id" text REFERENCES "user"("id") ON DELETE SET NULL,
  "action" text NOT NULL,
  "entity" text NOT NULL,
  "entity_id" text,
  "data" jsonb,
  "created_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX "audit_log_entity_idx" ON "audit_log" ("entity", "entity_id");
