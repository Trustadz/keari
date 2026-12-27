-- owner: products
ALTER TABLE "products"."product" DROP CONSTRAINT "product_status_check";
ALTER TABLE "products"."product"
  ADD CONSTRAINT "product_status_check"
  CHECK ("status" IN ('candidate', 'research', 'shortlisted', 'selected', 'rejected'));
