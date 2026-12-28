import { db } from "@/platform/db";
import { recordAuditEvent } from "@/modules/activity/public";
import {
  listGrantsForPrincipal,
  listProjectRoleDefinitions,
  type Permission,
  type ProjectRole,
} from "@/modules/identity/public";
import {
  getProductInProject,
  listProductsForProjects,
  type ProductDto,
} from "@/modules/products/public";
import { listProjects } from "@/modules/projects/public";
import {
  isProductTagged,
  listProductTags,
  tagProduct,
  untagProduct,
} from "@/modules/wishlist/public";
import { AppError } from "@/shared/errors";
import {
  actorRef,
  permissionsFor,
  requireProjectPermission,
  type ApplicationActor,
} from "./actor";

export interface WishlistEntry {
  project: import("@/modules/projects/public").ProjectDto;
  role: ProjectRole;
  permissions: Record<Permission, boolean>;
  products: ProductDto[];
}

export async function listWishlist(actor: ApplicationActor): Promise<WishlistEntry[]> {
  const grants = await listGrantsForPrincipal(db, actor.id);
  if (grants.length === 0) return [];
  const roleByProject = new Map(grants.map((grant) => [grant.projectId, grant.role]));
  const projectIds = grants.map((grant) => grant.projectId);
  const projects = (await listProjects(db, projectIds)).filter((project) => !project.archivedAt);
  if (projects.length === 0) return [];
  const visibleIds = projects.map((project) => project.id);
  const products = await listProductsForProjects(db, visibleIds);
  const tags = await listProductTags(
    db,
    products.map((product) => product.id),
  );
  if (tags.length === 0) return [];
  const taggedProductIds = new Set(tags.map((tag) => tag.productId));
  const productsByProject = new Map<string, ProductDto[]>();
  for (const product of products) {
    if (!taggedProductIds.has(product.id)) continue;
    const list = productsByProject.get(product.projectId) ?? [];
    list.push(product);
    productsByProject.set(product.projectId, list);
  }
  const roleDefinitions = await listProjectRoleDefinitions(db);
  const permissionsByRole = new Map(
    roleDefinitions.map((definition) => [definition.role, definition.permissions]),
  );
  return projects.flatMap((project) => {
    const tagged = productsByProject.get(project.id);
    if (!tagged || tagged.length === 0) return [];
    const role = roleByProject.get(project.id) as ProjectRole;
    return [
      {
        project,
        role,
        permissions: permissionsFor(permissionsByRole.get(role) ?? [], actor.scopes),
        products: tagged,
      },
    ];
  });
}

export async function setProductWishlist(
  actor: ApplicationActor,
  projectId: string,
  productId: string,
  tagged: boolean,
): Promise<boolean> {
  await requireProjectPermission(db, actor, projectId, "wishlist.manage");
  const product = await getProductInProject(db, projectId, productId);
  if (!product) throw new AppError("not_found", "Product not found");
  const current = await isProductTagged(db, productId);
  if (current === tagged) return current;
  await db.transaction(async (tx) => {
    if (tagged) {
      await tagProduct(tx, { productId, projectId, addedBy: actor.id });
    } else {
      await untagProduct(tx, productId);
    }
    await recordAuditEvent(tx, {
      eventType: tagged ? "product.wishlisted" : "product.unwishlisted",
      scopeType: "product",
      projectId,
      productId,
      targetType: "product",
      targetId: productId,
      actor: actorRef(actor),
      newValues: { productName: product.name },
    });
  });
  return tagged;
}
