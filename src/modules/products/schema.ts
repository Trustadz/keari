import { bigint, index, integer, pgSchema, text, timestamp } from "drizzle-orm/pg-core";

export const productsSchema = pgSchema("products");

export const product = productsSchema.table(
  "product",
  {
    id: text("id").primaryKey(),
    projectId: text("project_id").notNull(),
    name: text("name").notNull(),
    brand: text("brand"),
    model: text("model"),
    variant: text("variant"),
    description: text("description"),
    sourceUrl: text("source_url"),
    imageUrl: text("image_url"),
    imageAssetId: text("image_asset_id"),
    status: text("status", {
      enum: ["candidate", "research", "shortlisted", "selected", "rejected"],
    })
      .notNull()
      .default("candidate"),
    targetPriceAmountMinor: bigint("target_price_amount_minor", { mode: "number" }),
    targetPriceCurrency: text("target_price_currency"),
    createdBy: text("created_by").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("product_project_idx").on(table.projectId),
    index("product_status_idx").on(table.status),
    index("product_created_by_idx").on(table.createdBy),
  ],
);

export const productShop = productsSchema.table(
  "product_shop",
  {
    id: text("id").primaryKey(),
    productId: text("product_id").notNull(),
    name: text("name").notNull(),
    url: text("url").notNull(),
    priceAmountMinor: bigint("price_amount_minor", { mode: "number" }),
    priceCurrency: text("price_currency"),
    createdBy: text("created_by").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("product_shop_product_idx").on(table.productId),
    index("product_shop_price_idx").on(table.priceAmountMinor),
  ],
);

export const productImage = productsSchema.table(
  "product_image",
  {
    id: text("id").primaryKey(),
    productId: text("product_id").notNull(),
    assetId: text("asset_id").notNull(),
    position: integer("position").notNull().default(0),
    createdBy: text("created_by").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("product_image_product_idx").on(table.productId),
    index("product_image_file_asset_idx").on(table.assetId),
  ],
);
