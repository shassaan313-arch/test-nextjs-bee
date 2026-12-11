/**
 * Database schema. Mirrors drizzle/*.sql (hand-written migrations): change
 * both together. Money is integer minor units (pence/cents).
 */
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import type { Lang } from "@/lib/markets";

const ts = (name: string) => timestamp(name, { withTimezone: true, mode: "date" });
const created = () => ts("created_at").notNull().defaultNow();

export type Role = "customer" | "trade" | "manufacturer" | "admin";
export type Localised = Partial<Record<Lang, string>>;
export interface Address {
  name?: string;
  phone?: string;
  /** Delivery instructions from checkout. */
  instructions?: string;
  line1: string;
  line2?: string;
  city: string;
  region?: string;
  postcode: string;
  country: string;
}

// ---------------------------------------------------------------------------
// Accounts (Better Auth core + admin plugin)
// ---------------------------------------------------------------------------

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: created(),
  updatedAt: ts("updated_at").notNull().defaultNow(),
  role: text("role").$type<Role>().notNull().default("customer"),
  banned: boolean("banned").default(false),
  banReason: text("ban_reason"),
  banExpires: ts("ban_expires"),
});

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: ts("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: created(),
    updatedAt: ts("updated_at").notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    impersonatedBy: text("impersonated_by"),
  },
  (t) => [index("session_user_idx").on(t.userId)],
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: ts("access_token_expires_at"),
    refreshTokenExpiresAt: ts("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: created(),
    updatedAt: ts("updated_at").notNull(),
  },
  (t) => [index("account_user_idx").on(t.userId)],
);

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: ts("expires_at").notNull(),
    createdAt: created(),
    updatedAt: ts("updated_at").notNull().defaultNow(),
  },
  (t) => [index("verification_identifier_idx").on(t.identifier)],
);

// ---------------------------------------------------------------------------
// Companies: B2B trade buyers and manufacturers
// ---------------------------------------------------------------------------

export type CompanyKind = "trade" | "manufacturer";
export type CompanyStatus = "pending" | "approved" | "rejected" | "suspended";

export const company = pgTable(
  "company",
  {
    id: text("id").primaryKey(),
    kind: text("kind").$type<CompanyKind>().notNull(),
    name: text("name").notNull(),
    registrationNumber: text("registration_number"),
    taxNumber: text("tax_number"),
    market: text("market").notNull(),
    website: text("website"),
    phone: text("phone"),
    address: jsonb("address").$type<Address>(),
    status: text("status").$type<CompanyStatus>().notNull().default("pending"),
    invoiceTermsDays: integer("invoice_terms_days"),
    creditLimitMinor: integer("credit_limit_minor"),
    notes: text("notes"),
    createdAt: created(),
    reviewedAt: ts("reviewed_at"),
    reviewedBy: text("reviewed_by").references(() => user.id, { onDelete: "set null" }),
  },
  (t) => [index("company_kind_status_idx").on(t.kind, t.status)],
);

export const companyMember = pgTable(
  "company_member",
  {
    companyId: text("company_id")
      .notNull()
      .references(() => company.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    role: text("role").$type<"owner" | "staff">().notNull().default("owner"),
    createdAt: created(),
  },
  (t) => [primaryKey({ columns: [t.companyId, t.userId] }), index("company_member_user_idx").on(t.userId)],
);

// ---------------------------------------------------------------------------
// Catalogue
// ---------------------------------------------------------------------------

export type ProductStatus = "draft" | "pending_review" | "live" | "archived";
export type ProductBadge = "new" | "madeToMeasure" | "beginner";
export type Currency = "GBP" | "USD" | "EUR";

export const product = pgTable(
  "product",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    manufacturerId: text("manufacturer_id").references(() => company.id, { onDelete: "set null" }),
    status: text("status").$type<ProductStatus>().notNull().default("draft"),
    name: jsonb("name").$type<Localised>().notNull(),
    description: jsonb("description").$type<Localised>(),
    specs: jsonb("specs").$type<Partial<Record<Lang, string[]>>>(),
    tags: text("tags").array().notNull().default([]),
    photo: text("photo"),
    layers: integer("layers"),
    madeToMeasure: boolean("made_to_measure").notNull().default(false),
    badge: text("badge").$type<ProductBadge>(),
    isSample: boolean("is_sample").notNull().default(false),
    sortOrder: integer("sort_order").notNull().default(100),
    reviewNote: text("review_note"),
    createdAt: created(),
    updatedAt: ts("updated_at").notNull().defaultNow(),
  },
  (t) => [index("product_manufacturer_idx").on(t.manufacturerId), index("product_status_idx").on(t.status)],
);

export const productVariant = pgTable(
  "product_variant",
  {
    id: text("id").primaryKey(),
    productId: text("product_id")
      .notNull()
      .references(() => product.id, { onDelete: "cascade" }),
    sku: text("sku").notNull().unique(),
    size: text("size"),
    colour: text("colour"),
    stock: integer("stock").notNull().default(0),
  },
  (t) => [index("product_variant_product_idx").on(t.productId)],
);

export const productPrice = pgTable(
  "product_price",
  {
    productId: text("product_id")
      .notNull()
      .references(() => product.id, { onDelete: "cascade" }),
    currency: text("currency").$type<Currency>().notNull(),
    retailMinor: integer("retail_minor").notNull(),
    tradeMinor: integer("trade_minor"),
  },
  (t) => [primaryKey({ columns: [t.productId, t.currency] })],
);

export const priceTier = pgTable(
  "price_tier",
  {
    productId: text("product_id")
      .notNull()
      .references(() => product.id, { onDelete: "cascade" }),
    currency: text("currency").$type<Currency>().notNull(),
    minQty: integer("min_qty").notNull(),
    unitMinor: integer("unit_minor").notNull(),
  },
  (t) => [primaryKey({ columns: [t.productId, t.currency, t.minQty] })],
);

// ---------------------------------------------------------------------------
// Orders, fulfilment and made-to-measure production
// ---------------------------------------------------------------------------

export type OrderStatus =
  | "pending_payment"
  | "paid"
  | "on_invoice"
  | "in_production"
  | "part_dispatched"
  | "dispatched"
  | "delivered"
  | "cancelled";

export const order = pgTable(
  "order",
  {
    id: text("id").primaryKey(),
    number: serial("number").unique(),
    userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
    companyId: text("company_id").references(() => company.id, { onDelete: "set null" }),
    channel: text("channel").$type<"b2c" | "b2b">().notNull(),
    market: text("market").notNull(),
    currency: text("currency").$type<Currency>().notNull(),
    status: text("status").$type<OrderStatus>().notNull().default("pending_payment"),
    paymentMethod: text("payment_method").$type<"card" | "invoice">().notNull(),
    invoiceDueAt: ts("invoice_due_at"),
    subtotalMinor: integer("subtotal_minor").notNull(),
    shippingMinor: integer("shipping_minor").notNull().default(0),
    taxMinor: integer("tax_minor").notNull().default(0),
    totalMinor: integer("total_minor").notNull(),
    email: text("email").notNull(),
    shippingAddress: jsonb("shipping_address").$type<Address>().notNull(),
    billingAddress: jsonb("billing_address").$type<Address>(),
    purchaseOrderRef: text("purchase_order_ref"),
    paymentRef: text("payment_ref"),
    paidAt: ts("paid_at"),
    quoteId: text("quote_id"),
    createdAt: created(),
    updatedAt: ts("updated_at").notNull().defaultNow(),
  },
  (t) => [
    index("order_user_idx").on(t.userId),
    index("order_company_idx").on(t.companyId),
    index("order_status_idx").on(t.status),
  ],
);

export const orderItem = pgTable(
  "order_item",
  {
    id: text("id").primaryKey(),
    orderId: text("order_id")
      .notNull()
      .references(() => order.id, { onDelete: "cascade" }),
    productId: text("product_id").references(() => product.id, { onDelete: "set null" }),
    variantId: text("variant_id").references(() => productVariant.id, { onDelete: "set null" }),
    manufacturerId: text("manufacturer_id").references(() => company.id, { onDelete: "set null" }),
    name: text("name").notNull(),
    sku: text("sku"),
    qty: integer("qty").notNull(),
    unitMinor: integer("unit_minor").notNull(),
    measurements: jsonb("measurements").$type<Record<string, number>>(),
  },
  (t) => [index("order_item_order_idx").on(t.orderId), index("order_item_manufacturer_idx").on(t.manufacturerId)],
);

export const shipment = pgTable(
  "shipment",
  {
    id: text("id").primaryKey(),
    orderId: text("order_id")
      .notNull()
      .references(() => order.id, { onDelete: "cascade" }),
    manufacturerId: text("manufacturer_id").references(() => company.id, { onDelete: "set null" }),
    carrier: text("carrier"),
    trackingNumber: text("tracking_number"),
    itemIds: text("item_ids").array().notNull().default([]),
    shippedAt: ts("shipped_at").notNull().defaultNow(),
    createdBy: text("created_by").references(() => user.id, { onDelete: "set null" }),
  },
  (t) => [index("shipment_order_idx").on(t.orderId)],
);

export type ProductionStatus = "received" | "cutting" | "sewing" | "quality_check" | "ready" | "dispatched";

export const productionJob = pgTable(
  "production_job",
  {
    id: text("id").primaryKey(),
    orderItemId: text("order_item_id")
      .notNull()
      .unique()
      .references(() => orderItem.id, { onDelete: "cascade" }),
    manufacturerId: text("manufacturer_id").references(() => company.id, { onDelete: "set null" }),
    measurements: jsonb("measurements").$type<Record<string, number>>().notNull(),
    status: text("status").$type<ProductionStatus>().notNull().default("received"),
    notes: text("notes"),
    dueAt: ts("due_at"),
    updatedAt: ts("updated_at").notNull().defaultNow(),
  },
  (t) => [index("production_job_manufacturer_idx").on(t.manufacturerId, t.status)],
);

// ---------------------------------------------------------------------------
// B2B quotes
// ---------------------------------------------------------------------------

export type QuoteStatus = "new" | "assigned" | "quoted" | "accepted" | "declined" | "expired";

export const quote = pgTable(
  "quote",
  {
    id: text("id").primaryKey(),
    number: serial("number").unique(),
    companyId: text("company_id").references(() => company.id, { onDelete: "set null" }),
    userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
    contactName: text("contact_name").notNull(),
    contactEmail: text("contact_email").notNull(),
    organisation: text("organisation"),
    market: text("market").notNull(),
    currency: text("currency").$type<Currency>().notNull(),
    message: text("message").notNull(),
    status: text("status").$type<QuoteStatus>().notNull().default("new"),
    manufacturerId: text("manufacturer_id").references(() => company.id, { onDelete: "set null" }),
    validUntil: ts("valid_until"),
    createdAt: created(),
    updatedAt: ts("updated_at").notNull().defaultNow(),
  },
  (t) => [index("quote_status_idx").on(t.status), index("quote_manufacturer_idx").on(t.manufacturerId)],
);

export const quoteLine = pgTable(
  "quote_line",
  {
    id: text("id").primaryKey(),
    quoteId: text("quote_id")
      .notNull()
      .references(() => quote.id, { onDelete: "cascade" }),
    productId: text("product_id").references(() => product.id, { onDelete: "set null" }),
    description: text("description").notNull(),
    qty: integer("qty").notNull(),
    unitMinor: integer("unit_minor"),
  },
  (t) => [index("quote_line_quote_idx").on(t.quoteId)],
);

export const quoteMessage = pgTable(
  "quote_message",
  {
    id: text("id").primaryKey(),
    quoteId: text("quote_id")
      .notNull()
      .references(() => quote.id, { onDelete: "cascade" }),
    authorId: text("author_id").references(() => user.id, { onDelete: "set null" }),
    body: text("body").notNull(),
    createdAt: created(),
  },
  (t) => [index("quote_message_quote_idx").on(t.quoteId)],
);

// ---------------------------------------------------------------------------
// Audit trail
// ---------------------------------------------------------------------------

export const auditLog = pgTable(
  "audit_log",
  {
    id: text("id").primaryKey(),
    actorId: text("actor_id").references(() => user.id, { onDelete: "set null" }),
    action: text("action").notNull(),
    entity: text("entity").notNull(),
    entityId: text("entity_id"),
    data: jsonb("data"),
    createdAt: created(),
  },
  (t) => [index("audit_log_entity_idx").on(t.entity, t.entityId)],
);

// ---------------------------------------------------------------------------
// Cart (identified by a cookie; linked to the user when signed in)
// ---------------------------------------------------------------------------

export const cart = pgTable(
  "cart",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").references(() => user.id, { onDelete: "cascade" }),
    market: text("market").notNull(),
    createdAt: created(),
    updatedAt: ts("updated_at").notNull().defaultNow(),
  },
  (t) => [index("cart_user_idx").on(t.userId)],
);

export const cartItem = pgTable(
  "cart_item",
  {
    id: text("id").primaryKey(),
    cartId: text("cart_id")
      .notNull()
      .references(() => cart.id, { onDelete: "cascade" }),
    variantId: text("variant_id")
      .notNull()
      .references(() => productVariant.id, { onDelete: "cascade" }),
    qty: integer("qty").notNull(),
    measurements: jsonb("measurements").$type<Record<string, number>>(),
    createdAt: created(),
  },
  (t) => [index("cart_item_cart_idx").on(t.cartId)],
);