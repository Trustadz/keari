import { index, pgSchema, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

export const wishlistSchema = pgSchema("wishlist");

export const productTag = wishlistSchema.table(
  "product_tag",
  {
    id: text("id").primaryKey(),
    productId: text("product_id").notNull(),
    projectId: text("project_id").notNull(),
    addedBy: text("added_by").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("wishlist_product_tag_product_idx").on(table.productId),
    index("wishlist_product_tag_project_idx").on(table.projectId),
  ],
);
