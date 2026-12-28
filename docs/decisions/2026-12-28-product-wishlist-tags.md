# Wishlist is a product tag

## Decision

Wishlist membership is a tag on a product, not a project-level intent.

- `wishlist.product_tag` links one product to its project and the actor who
  tagged it.
- A product can be tagged independently of status, project workflow or priority.
- The top-level Wishlist view lists tagged products across visible projects.
- The product page has a Wishlist toggle; the Wishlist view can remove tags.
- The project-level `wishlist.wishlist_intent` preference/notes model is removed.
- Existing project intents are migrated into tags on their selected products.
- Project cards show the Wishlist marker when a project has any tagged product.
- Tagging and untagging remain governed by `wishlist.manage`.

## Consequences

- The project page no longer has a Wishlist panel.
- The wishlist preference (`exact` / `alternatives` / `still deciding`) and notes
  are gone.
- "Wishlisted" and "selected" are independent facts.
