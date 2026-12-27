import { randomUUID } from "node:crypto";
import { and, asc, eq, ilike, inArray } from "drizzle-orm";
import { type DatabaseExecutor } from "@/platform/db";
import { AppError } from "@/shared/errors";
import type { Money } from "@/shared/money";
import { moneyFromParts, normalizeCurrency } from "@/shared/money";
import { product, productImage, productShop } from "./schema";

export const PRODUCT_STATUSES = [
  "candidate",
  "research",
  "shortlisted",
  "selected",
  "rejected",
] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export interface ProductDto {
  id: string;
  projectId: string;
  name: string;
  brand: string | null;
  model: string | null;
  variant: string | null;
  description: string | null;
  sourceUrl: string | null;
  imageUrl: string | null;
  imageAssetId: string | null;
  status: ProductStatus;
  targetPrice: Money | null;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

function toProductDto(row: typeof product.$inferSelect): ProductDto {
  return {
    id: row.id,
    projectId: row.projectId,
    name: row.name,
    brand: row.brand,
    model: row.model,
    variant: row.variant,
    description: row.description,
    sourceUrl: row.sourceUrl,
    imageUrl: row.imageUrl,
    imageAssetId: row.imageAssetId,
    status: row.status,
    targetPrice: moneyFromParts(row.targetPriceAmountMinor, row.targetPriceCurrency),
    createdBy: row.createdBy,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export function isProductStatus(value: string): value is ProductStatus {
  return (PRODUCT_STATUSES as readonly string[]).includes(value);
}

function normalizeOptionalText(value: string | null | undefined, field: string, max = 200): string | null {
  if (value === undefined) return null;
  if (value === null) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.length > max) throw new AppError("validation", `${field} is too long`);
  return trimmed;
}

function normalizeOptionalUrl(value: string | null | undefined, field: string): string | null {
  if (value === undefined || value === null) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.length > 2048) throw new AppError("validation", `${field} is too long`);
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new AppError("validation", `${field} must be a valid URL`);
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new AppError("validation", `${field} must use http or https`);
  }
  if (parsed.username || parsed.password) {
    throw new AppError("validation", `${field} must not contain credentials`);
  }
  return parsed.toString();
}

function validateName(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) throw new AppError("validation", "Product name is required");
  if (trimmed.length > 200) throw new AppError("validation", "Product name is too long");
  return trimmed;
}

export async function getProduct(
  executor: DatabaseExecutor,
  productId: string,
): Promise<ProductDto | null> {
  const [row] = await executor.select().from(product).where(eq(product.id, productId)).limit(1);
  return row ? toProductDto(row) : null;
}

export async function getProductInProject(
  executor: DatabaseExecutor,
  projectId: string,
  productId: string,
): Promise<ProductDto | null> {
  const [row] = await executor
    .select()
    .from(product)
    .where(and(eq(product.id, productId), eq(product.projectId, projectId)))
    .limit(1);
  return row ? toProductDto(row) : null;
}

export async function listProductsForProject(
  executor: DatabaseExecutor,
  projectId: string,
): Promise<ProductDto[]> {
  const rows = await executor
    .select()
    .from(product)
    .where(eq(product.projectId, projectId))
    .orderBy(asc(product.createdAt), asc(product.name));
  return rows.map(toProductDto);
}

export async function listProductsForProjects(
  executor: DatabaseExecutor,
  projectIds: string[],
): Promise<ProductDto[]> {
  if (projectIds.length === 0) return [];
  const rows = await executor
    .select()
    .from(product)
    .where(inArray(product.projectId, projectIds))
    .orderBy(asc(product.createdAt), asc(product.name));
  return rows.map(toProductDto);
}

export async function projectIdsWithProductMatching(
  executor: DatabaseExecutor,
  projectIds: string[],
  term: string,
): Promise<string[]> {
  if (projectIds.length === 0) return [];
  const rows = await executor
    .selectDistinct({ projectId: product.projectId })
    .from(product)
    .where(and(inArray(product.projectId, projectIds), ilike(product.name, `%${term}%`)));
  return rows.map((row) => row.projectId);
}

export async function createProduct(
  executor: DatabaseExecutor,
  input: {
    projectId: string;
    name: string;
    brand?: string | null;
    model?: string | null;
    variant?: string | null;
    description?: string | null;
    sourceUrl?: string | null;
    imageUrl?: string | null;
    imageAssetId?: string | null;
    targetPrice?: Money | null;
    createdBy: string;
  },
): Promise<ProductDto> {
  if (input.targetPrice && input.targetPrice.amountMinor < 0) {
    throw new AppError("validation", "Target price cannot be negative");
  }
  const id = randomUUID();
  await executor.insert(product).values({
    id,
    projectId: input.projectId,
    name: validateName(input.name),
    brand: normalizeOptionalText(input.brand, "Brand"),
    model: normalizeOptionalText(input.model, "Model"),
    variant: normalizeOptionalText(input.variant, "Variant"),
    description: normalizeOptionalText(input.description, "Description", 4000),
    sourceUrl: normalizeOptionalUrl(input.sourceUrl, "Source URL"),
    imageUrl: normalizeOptionalUrl(input.imageUrl, "Image URL"),
    imageAssetId: input.imageAssetId ?? null,
    targetPriceAmountMinor: input.targetPrice?.amountMinor ?? null,
    targetPriceCurrency: input.targetPrice ? normalizeCurrency(input.targetPrice.currency) : null,
    createdBy: input.createdBy,
  });
  return (await getProduct(executor, id)) as ProductDto;
}

export async function updateProduct(
  executor: DatabaseExecutor,
  productId: string,
  input: {
    name?: string;
    brand?: string | null;
    model?: string | null;
    variant?: string | null;
    description?: string | null;
    sourceUrl?: string | null;
    imageUrl?: string | null;
    imageAssetId?: string | null;
    targetPrice?: Money | null;
  },
): Promise<ProductDto> {
  const values: Partial<typeof product.$inferInsert> = {};
  if (input.name !== undefined) values.name = validateName(input.name);
  if (input.brand !== undefined) values.brand = normalizeOptionalText(input.brand, "Brand");
  if (input.model !== undefined) values.model = normalizeOptionalText(input.model, "Model");
  if (input.variant !== undefined) values.variant = normalizeOptionalText(input.variant, "Variant");
  if (input.description !== undefined) {
    values.description = normalizeOptionalText(input.description, "Description", 4000);
  }
  if (input.sourceUrl !== undefined) values.sourceUrl = normalizeOptionalUrl(input.sourceUrl, "Source URL");
  if (input.imageUrl !== undefined) values.imageUrl = normalizeOptionalUrl(input.imageUrl, "Image URL");
  if (input.imageAssetId !== undefined) values.imageAssetId = input.imageAssetId;
  if (input.targetPrice !== undefined) {
    if (input.targetPrice && input.targetPrice.amountMinor < 0) {
      throw new AppError("validation", "Target price cannot be negative");
    }
    values.targetPriceAmountMinor = input.targetPrice?.amountMinor ?? null;
    values.targetPriceCurrency = input.targetPrice
      ? normalizeCurrency(input.targetPrice.currency)
      : null;
  }

  const [updated] = await executor
    .update(product)
    .set(values)
    .where(eq(product.id, productId))
    .returning();
  if (!updated) throw new AppError("not_found", "Product not found");
  return toProductDto(updated);
}

export async function changeProductStatus(
  executor: DatabaseExecutor,
  productId: string,
  status: ProductStatus,
): Promise<ProductDto> {
  if (!isProductStatus(status)) throw new AppError("validation", "Unknown product status");
  const [updated] = await executor
    .update(product)
    .set({ status })
    .where(eq(product.id, productId))
    .returning();
  if (!updated) throw new AppError("not_found", "Product not found");
  return toProductDto(updated);
}

export interface ProductShopDto {
  id: string;
  productId: string;
  name: string;
  url: string;
  price: Money | null;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

function toProductShopDto(row: typeof productShop.$inferSelect): ProductShopDto {
  return {
    id: row.id,
    productId: row.productId,
    name: row.name,
    url: row.url,
    price: moneyFromParts(row.priceAmountMinor, row.priceCurrency),
    createdBy: row.createdBy,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function validateShopName(value: string): string {
  const name = value.trim();
  if (!name) throw new AppError("validation", "Shop name is required");
  if (name.length > 200) throw new AppError("validation", "Shop name is too long");
  return name;
}

function validateShopUrl(value: string): string {
  const url = normalizeOptionalUrl(value, "Shop URL");
  if (!url) throw new AppError("validation", "Shop URL is required");
  return url;
}

export async function listProductShops(
  executor: DatabaseExecutor,
  productId: string,
): Promise<ProductShopDto[]> {
  const rows = await executor
    .select()
    .from(productShop)
    .where(eq(productShop.productId, productId))
    .orderBy(asc(productShop.priceAmountMinor), asc(productShop.createdAt));
  return rows.map(toProductShopDto);
}

export async function getProductShop(
  executor: DatabaseExecutor,
  shopId: string,
): Promise<ProductShopDto | null> {
  const [row] = await executor
    .select()
    .from(productShop)
    .where(eq(productShop.id, shopId))
    .limit(1);
  return row ? toProductShopDto(row) : null;
}

export async function createProductShop(
  executor: DatabaseExecutor,
  input: {
    productId: string;
    name: string;
    url: string;
    price?: Money | null;
    createdBy: string;
  },
): Promise<ProductShopDto> {
  if (input.price && input.price.amountMinor < 0) {
    throw new AppError("validation", "Shop price cannot be negative");
  }
  const id = randomUUID();
  await executor.insert(productShop).values({
    id,
    productId: input.productId,
    name: validateShopName(input.name),
    url: validateShopUrl(input.url),
    priceAmountMinor: input.price?.amountMinor ?? null,
    priceCurrency: input.price ? normalizeCurrency(input.price.currency) : null,
    createdBy: input.createdBy,
  });
  return (await getProductShop(executor, id)) as ProductShopDto;
}

export async function updateProductShop(
  executor: DatabaseExecutor,
  shopId: string,
  input: {
    name?: string;
    url?: string;
    price?: Money | null;
  },
): Promise<ProductShopDto> {
  const values: Partial<typeof productShop.$inferInsert> = {};
  if (input.name !== undefined) values.name = validateShopName(input.name);
  if (input.url !== undefined) values.url = validateShopUrl(input.url);
  if (input.price !== undefined) {
    if (input.price && input.price.amountMinor < 0) {
      throw new AppError("validation", "Shop price cannot be negative");
    }
    values.priceAmountMinor = input.price?.amountMinor ?? null;
    values.priceCurrency = input.price ? normalizeCurrency(input.price.currency) : null;
  }
  const [updated] = await executor
    .update(productShop)
    .set(values)
    .where(eq(productShop.id, shopId))
    .returning();
  if (!updated) throw new AppError("not_found", "Shop not found");
  return toProductShopDto(updated);
}

export async function deleteProductShop(
  executor: DatabaseExecutor,
  shopId: string,
): Promise<void> {
  const [deleted] = await executor
    .delete(productShop)
    .where(eq(productShop.id, shopId))
    .returning();
  if (!deleted) throw new AppError("not_found", "Shop not found");
}

export interface ProductImageDto {
  id: string;
  productId: string;
  assetId: string;
  position: number;
  createdBy: string;
  createdAt: Date;
}

function toProductImageDto(row: typeof productImage.$inferSelect): ProductImageDto {
  return {
    id: row.id,
    productId: row.productId,
    assetId: row.assetId,
    position: row.position,
    createdBy: row.createdBy,
    createdAt: row.createdAt,
  };
}

export async function listProductImages(
  executor: DatabaseExecutor,
  productId: string,
): Promise<ProductImageDto[]> {
  const rows = await executor
    .select()
    .from(productImage)
    .where(eq(productImage.productId, productId))
    .orderBy(asc(productImage.position), asc(productImage.createdAt));
  return rows.map(toProductImageDto);
}

export async function getProductImageRow(
  executor: DatabaseExecutor,
  imageId: string,
): Promise<ProductImageDto | null> {
  const [row] = await executor
    .select()
    .from(productImage)
    .where(eq(productImage.id, imageId))
    .limit(1);
  return row ? toProductImageDto(row) : null;
}

async function writeImagePositions(
  executor: DatabaseExecutor,
  images: ProductImageDto[],
): Promise<void> {
  for (const [position, image] of images.entries()) {
    await executor
      .update(productImage)
      .set({ position })
      .where(eq(productImage.id, image.id));
  }
}

async function syncCoverFromImages(
  executor: DatabaseExecutor,
  productId: string,
): Promise<void> {
  const images = await listProductImages(executor, productId);
  await executor
    .update(product)
    .set({ imageAssetId: images[0]?.assetId ?? null })
    .where(eq(product.id, productId));
}

export async function addProductImage(
  executor: DatabaseExecutor,
  input: { productId: string; assetId: string; createdBy: string },
): Promise<ProductImageDto> {
  const existingProduct = await getProduct(executor, input.productId);
  if (!existingProduct) throw new AppError("not_found", "Product not found");
  const images = await listProductImages(executor, input.productId);
  const id = randomUUID();
  const position = images.length === 0 ? 0 : Math.max(...images.map((image) => image.position)) + 1;
  await executor.insert(productImage).values({
    id,
    productId: input.productId,
    assetId: input.assetId,
    position,
    createdBy: input.createdBy,
  });
  if (images.length === 0 || !existingProduct.imageAssetId) {
    await executor.update(product).set({ imageAssetId: input.assetId }).where(eq(product.id, input.productId));
  }
  return (await getProductImageRow(executor, id)) as ProductImageDto;
}

export async function setProductImageCover(
  executor: DatabaseExecutor,
  productId: string,
  imageId: string,
): Promise<ProductImageDto> {
  const images = await listProductImages(executor, productId);
  const target = images.find((image) => image.id === imageId);
  if (!target) throw new AppError("not_found", "Image not found");
  const reordered = [target, ...images.filter((image) => image.id !== imageId)];
  await writeImagePositions(executor, reordered);
  await executor.update(product).set({ imageAssetId: target.assetId }).where(eq(product.id, productId));
  return (await getProductImageRow(executor, imageId)) as ProductImageDto;
}

export async function removeProductImage(
  executor: DatabaseExecutor,
  productId: string,
  imageId: string,
): Promise<void> {
  const [deleted] = await executor
    .delete(productImage)
    .where(and(eq(productImage.id, imageId), eq(productImage.productId, productId)))
    .returning();
  if (!deleted) throw new AppError("not_found", "Image not found");
  const remaining = await listProductImages(executor, productId);
  await writeImagePositions(executor, remaining);
  await syncCoverFromImages(executor, productId);
}

export async function moveProductImage(
  executor: DatabaseExecutor,
  productId: string,
  imageId: string,
  direction: "up" | "down",
): Promise<void> {
  const images = await listProductImages(executor, productId);
  const index = images.findIndex((image) => image.id === imageId);
  if (index === -1) throw new AppError("not_found", "Image not found");
  const targetIndex = direction === "up" ? index - 1 : index + 1;
  if (targetIndex < 0 || targetIndex >= images.length) return;
  const reordered = [...images];
  const [moved] = reordered.splice(index, 1);
  reordered.splice(targetIndex, 0, moved);
  await writeImagePositions(executor, reordered);
  await syncCoverFromImages(executor, productId);
}

export async function ensureProductImageCover(
  executor: DatabaseExecutor,
  input: { productId: string; assetId: string; createdBy: string },
): Promise<void> {
  const images = await listProductImages(executor, input.productId);
  let target = images.find((image) => image.assetId === input.assetId);
  if (!target) {
    target = await addProductImage(executor, input);
  }
  const current = await listProductImages(executor, input.productId);
  const reordered = [target, ...current.filter((image) => image.id !== target.id)];
  await writeImagePositions(executor, reordered);
  await executor
    .update(product)
    .set({ imageAssetId: input.assetId })
    .where(eq(product.id, input.productId));
}

export async function removeProductImageCover(
  executor: DatabaseExecutor,
  productId: string,
): Promise<void> {
  const images = await listProductImages(executor, productId);
  if (images.length === 0) {
    await executor.update(product).set({ imageAssetId: null }).where(eq(product.id, productId));
    return;
  }
  await executor.delete(productImage).where(eq(productImage.id, images[0].id));
  const remaining = await listProductImages(executor, productId);
  await writeImagePositions(executor, remaining);
  await syncCoverFromImages(executor, productId);
}
