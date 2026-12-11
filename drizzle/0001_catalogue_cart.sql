-- Catalogue display fields, cart, and made-to-measure details on orders.

ALTER TABLE "product" ADD COLUMN "badge" text;
-- Sample products are placeholders: no Product structured data, and the admin can remove them in one go.
ALTER TABLE "product" ADD COLUMN "is_sample" boolean NOT NULL DEFAULT false;
ALTER TABLE "product" ADD COLUMN "sort_order" integer NOT NULL DEFAULT 100;
-- Why an admin sent a product back to the manufacturer.
ALTER TABLE "product" ADD COLUMN "review_note" text;

CREATE TABLE "cart" (
  "id" text PRIMARY KEY,
  "user_id" text REFERENCES "user"("id") ON DELETE CASCADE,
  "market" text NOT NULL,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX "cart_user_idx" ON "cart" ("user_id");

CREATE TABLE "cart_item" (
  "id" text PRIMARY KEY,
  "cart_id" text NOT NULL REFERENCES "cart"("id") ON DELETE CASCADE,
  "variant_id" text NOT NULL REFERENCES "product_variant"("id") ON DELETE CASCADE,
  "qty" integer NOT NULL,
  -- Made-to-measure body measurements in cm; null for standard sizes.
  "measurements" jsonb,
  "created_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX "cart_item_cart_idx" ON "cart_item" ("cart_id");

ALTER TABLE "order_item" ADD COLUMN "measurements" jsonb;
-- Stripe Checkout session for card orders.
ALTER TABLE "order" ADD COLUMN "payment_ref" text;
ALTER TABLE "order" ADD COLUMN "paid_at" timestamptz;
-- Quote that this order was created from, if any.
ALTER TABLE "order" ADD COLUMN "quote_id" text REFERENCES "quote"("id") ON DELETE SET NULL;
