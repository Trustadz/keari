-- owner: products
CREATE TABLE "products"."product_shop" (
	"id" text PRIMARY KEY NOT NULL,
	"product_id" text NOT NULL,
	"name" text NOT NULL,
	"url" text NOT NULL,
	"price_amount_minor" bigint,
	"price_currency" text,
	"created_by" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "product_shop_product_idx" ON "products"."product_shop" USING btree ("product_id");
--> statement-breakpoint
CREATE INDEX "product_shop_price_idx" ON "products"."product_shop" USING btree ("price_amount_minor");
--> statement-breakpoint
CREATE TABLE "products"."product_image" (
	"id" text PRIMARY KEY NOT NULL,
	"product_id" text NOT NULL,
	"asset_id" text NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"created_by" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "product_image_product_idx" ON "products"."product_image" USING btree ("product_id");
--> statement-breakpoint
CREATE INDEX "product_image_file_asset_idx" ON "products"."product_image" USING btree ("asset_id");
--> statement-breakpoint
INSERT INTO "products"."product_image" ("id", "product_id", "asset_id", "position", "created_by", "created_at")
SELECT gen_random_uuid()::text, "id", "image_asset_id", 0, "created_by", "created_at"
FROM "products"."product"
WHERE "image_asset_id" IS NOT NULL;
