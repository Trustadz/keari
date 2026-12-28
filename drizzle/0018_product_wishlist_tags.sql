-- owner: wishlist
CREATE TABLE "wishlist"."product_tag" (
	"id" text PRIMARY KEY NOT NULL,
	"product_id" text NOT NULL,
	"project_id" text NOT NULL,
	"added_by" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "wishlist_product_tag_product_idx" ON "wishlist"."product_tag" USING btree ("product_id");
--> statement-breakpoint
CREATE INDEX "wishlist_product_tag_project_idx" ON "wishlist"."product_tag" USING btree ("project_id");
--> statement-breakpoint
INSERT INTO "wishlist"."product_tag" ("id", "product_id", "project_id", "added_by", "created_at")
SELECT gen_random_uuid()::text, "product"."id", "product"."project_id", "wishlist_intent"."created_by", "wishlist_intent"."created_at"
FROM "wishlist"."wishlist_intent"
JOIN "products"."product" ON "products"."product"."project_id" = "wishlist"."wishlist_intent"."project_id"
  AND "products"."product"."status" = 'selected'
ON CONFLICT ("product_id") DO NOTHING;
--> statement-breakpoint
DROP TABLE "wishlist"."wishlist_intent";
