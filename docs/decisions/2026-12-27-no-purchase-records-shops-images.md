# Purchase records removed; product shops and image galleries

## Decision

Keari is a pre-purchase research tool. Purchase recording is removed from the
product: no purchase records, purchase UI, purchase API, purchase permissions,
or `purchase_manager` project role. The project workflow stage `Purchased` and
the explicit "Mark purchased and complete" action remain; they describe project
outcome, not proof of a transaction. Wishlist may later reserve a purchase path;
none is built now.

The purchases module's project wishlist intent is split into a `wishlist`
module and `wishlist` schema. Purchase record storage is dropped.

Product pages gain:

- **Shops**: product-level buy pages with shop name, URL, optional manually
  entered price and currency. The official manufacturer product page remains the
  separate `sourceUrl`. Shops sort by known price ascending, unpriced last.
- **Image gallery**: product images are stored as ordered `product_image` rows.
  The first image is the cover and mirrors `product.imageAssetId`. Images can be
  uploaded, reordered, set as cover and removed. The project has a single cover
  image; no project gallery. A future project gallery derives from the
  highest-priority product that has an image.

Product-page requirement definitions stay read-only; product qualification
values remain editable. Specification fields stay project-level; product values
can be edited and a compact form can add a new field on the fly. Other category
management stays off the product page.

## Consequences

- Purchase registration is no longer an MVP feature. The purchase-manager role
  and purchase permissions are removed.
- Existing purchase-manager grants migrate to viewer. Purchase record data is
  dropped.
- Product shops are manual, not monitored offers. Monitoring and offer
  acceptance remain M3 work.
- Shop price ordering uses the stored minor amount; currencies are not converted.
- Image rows for existing product cover assets are backfilled in the migration.
- The project cover does not appear in product galleries.
