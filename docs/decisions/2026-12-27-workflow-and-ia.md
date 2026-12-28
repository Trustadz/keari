# Workflow stages and page IA — 27 December 2026

Status: accepted, incremental UX work.

## Workflow

- Project stages are now Inbox, Researching, Decided and Purchased.
- Inbox absorbs Backlog. Decided absorbs Ready to buy. The workflow is still
  independent of the global project priority and of product selection statuses.
- Existing `backlog` rows migrate to `inbox`; existing `ready` rows migrate to
  `decided`. The stage labels are fixed; custom workflow stages are not part of
  this increment.
- Inbox is a project-board column (work outside the current research flow), not
  a top-level inbox, not the M2 research/attention inbox.

## Page IA

- Projects is the workflow board (Inbox, Researching, Decided, Purchased) with
  visual project cards, ordered by global priority. Inbox/Backlog and
  Decided/Ready to buy are merged.
- The project page lands on Products, a full-width status board. Project tabs
  for Requirements, Compare, Reviews, Attention and Activity remain separate
  concepts.
- Wishlist is a product tag with an overview of tagged products. It is not a
  project-level preference panel or a top-level shopping list.
- Reviews can point at the project and/or multiple products; a review appears
  on every linked page. This requires the review-target change in a later
  increment.
- Research is not a top-level concept. The project asks (Requirements and
  specification fields); the product answers (qualification status and values),
  and the product page is where those answers are edited and added.
- The app is desktop-first outside Wishlist. Drag gestures are the primary
  board movement; drag handles and duplicate status dropdowns are not the
  intended final UX.

## Product board and product page direction

- The Products section on a project is a full-width candidate status board:
  Candidate, Shortlisted, Selected, Rejected. Rejected cards are visibly muted and
  struck through. More product layouts are allowed later; the board is the first.
- Board cards are dragged whole (Trello-style). No grip handle and no duplicate
  status dropdown on the board. The priority list keeps its explicit stage
  control as the non-drag alternative.
- The product page is moving toward an e-commerce evidence sheet: gallery/image,
  title, price, specifications and requirements. Comments and History are planned
  as tabs within one activity section.
- The visual styling layer is planned after the page content/IA settles. Glass
  surfaces are an option for the product sheet, not a new information layer.


## Product stages

- Product board columns are Candidate, Research, Shortlist and
  Selected/Rejected. Selected and Rejected share the last column, with Rejected
  beneath Selected. The underlying product statuses remain distinct.
- When both decision sublists are empty they split the column 50/50; otherwise
  each sublist keeps at least the height of one product card.
- Board spacing uses grid/flex gap and an explicit board bottom margin. The board
  cards remain whole-card drag targets.

## Product page: e-commerce evidence sheet

- The product page uses a two-column product hero: a large product/project image
  gallery on the left; name, brand/model, status, target price, official product
  link and status actions on the right. Product shops are listed separately.
- Product status uses explicit buttons, not a dropdown.
- Requirements are listed against this product with MoSCoW and inline
  qualification controls. Requirements can be edited, added and have their
  MoSCoW changed from the product page.
- Specifications are grouped by field with source links, edit/archive controls
  and an add-specification form.
- Reviews are listed for the product and project-level reviews, with the
  existing add-review flow.
- Shops and activity are available on the same page. Activity is split into
  Comments and History tabs. Purchase recording was later removed; the product
  page has no purchase section.
- The visual layer uses a glass surface treatment on the product hero and
  sections. This is styling, not a new information layer.
- The project-page tab split and multi-target review linking remain subsequent
  increments. Product-level Wishlist tags are implemented separately.

## Product and project pages: definitions vs product values

- Product pages do not expose requirement-definition editing. Requirement text,
  expected value, MoSCoW and the project requirement list are read-only there;
  the product's own qualification status/note remain editable.
- Product specifications are read-only as a project/category field list. A
  product's specification values and units remain inline-editable, and a compact
  add-specification form can fill or quickly create a field. Sources are not
  repeated under every specification value on the product page; they remain in
  the research/compare views.
- Project-side Stage and Wishlist edit forms are collapsed by default. The
  project header still shows the stage; the forms open on demand.
- Vendor buy pages, multiple product images and the simplified Bought flow are
  separate increments pending data-model decisions.
