import { pgSchema, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

export const wishlistSchema = pgSchema("wishlist");

export const wishlistIntent = wishlistSchema.table(
  "wishlist_intent",
  {
    id: text("id").primaryKey(),
    projectId: text("project_id").notNull(),
    preference: text("preference", {
      enum: ["exact", "alternatives", "still_deciding"],
    })
      .notNull()
      .default("still_deciding"),
    notes: text("notes"),
    createdBy: text("created_by").notNull(),
    updatedBy: text("updated_by").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [uniqueIndex("wishlist_intent_project_idx").on(table.projectId)],
);
