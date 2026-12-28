import { randomUUID } from "node:crypto";
import { inArray } from "drizzle-orm";
import { type DatabaseExecutor } from "@/platform/db";
import { productTag } from "./schema";

export interface WishlistProductTagDto {
  id: string;
  productId: string;
  projectId: string;
  addedBy: string;
  createdAt: Date;
}

function toTagDto(row: typeof productTag.$inferSelect): WishlistProductTagDto {
  return {
    id: row.id,
    productId: row.productId,
    projectId: row.projectId,
    addedBy: row.addedBy,
    createdAt: row.createdAt,
  };
}

export async function isProductTagged(
  executor: DatabaseExecutor,
  productId: string,
): Promise<boolean> {
  const rows = await executor
    .select({ id: productTag.id })
    .from(productTag)
    .where(inArray(productTag.productId, [productId]))
    .limit(1);
  return rows.length > 0;
}

export async function listProductTags(
  executor: DatabaseExecutor,
  productIds: string[],
): Promise<WishlistProductTagDto[]> {
  if (productIds.length === 0) return [];
  const rows = await executor
    .select()
    .from(productTag)
    .where(inArray(productTag.productId, productIds));
  return rows.map(toTagDto);
}

export async function listTaggedProjectIds(
  executor: DatabaseExecutor,
  projectIds: string[],
): Promise<Set<string>> {
  if (projectIds.length === 0) return new Set();
  const rows = await executor
    .select({ projectId: productTag.projectId })
    .from(productTag)
    .where(inArray(productTag.projectId, projectIds));
  return new Set(rows.map((row) => row.projectId));
}

export async function tagProduct(
  executor: DatabaseExecutor,
  input: { productId: string; projectId: string; addedBy: string },
): Promise<WishlistProductTagDto> {
  await executor
    .insert(productTag)
    .values({
      id: randomUUID(),
      productId: input.productId,
      projectId: input.projectId,
      addedBy: input.addedBy,
    })
    .onConflictDoNothing({ target: productTag.productId });
  const [row] = await executor
    .select()
    .from(productTag)
    .where(inArray(productTag.productId, [input.productId]))
    .limit(1);
  if (!row) throw new Error("Wishlist tag could not be created");
  return toTagDto(row);
}

export async function untagProduct(
  executor: DatabaseExecutor,
  productId: string,
): Promise<void> {
  await executor.delete(productTag).where(inArray(productTag.productId, [productId]));
}
