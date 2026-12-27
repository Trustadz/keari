-- owner: purchases
CREATE SCHEMA "wishlist";
--> statement-breakpoint
ALTER TABLE "purchases"."wishlist_intent" SET SCHEMA "wishlist";
--> statement-breakpoint
DROP TABLE "purchases"."purchase_record";
--> statement-breakpoint
DROP SCHEMA "purchases";
--> statement-breakpoint
-- owner: identity
UPDATE "identity"."project_grant" SET "role" = 'viewer' WHERE "role" = 'purchase_manager';
--> statement-breakpoint
DELETE FROM "identity"."project_role" WHERE "role" = 'purchase_manager';
--> statement-breakpoint
ALTER TABLE "identity"."project_grant" DROP CONSTRAINT "project_grant_role_check";
--> statement-breakpoint
ALTER TABLE "identity"."project_grant"
  ADD CONSTRAINT "project_grant_role_check"
  CHECK ("role" IN ('owner', 'contributor', 'researcher', 'price_monitor', 'viewer'));
--> statement-breakpoint
ALTER TABLE "identity"."project_role" DROP CONSTRAINT "project_role_role_check";
--> statement-breakpoint
ALTER TABLE "identity"."project_role"
  ADD CONSTRAINT "project_role_role_check"
  CHECK ("role" IN ('owner', 'contributor', 'researcher', 'price_monitor', 'viewer'));
