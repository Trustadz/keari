import { db } from "@/platform/db";
import { env } from "@/platform/env";
import {
  listActivityForProduct,
  recordAuditEvent,
  type ActivityItem,
} from "@/modules/activity/public";
import { getAsset } from "@/modules/media/public";
import { isProductTagged } from "@/modules/wishlist/public";
import {
  addProductImage as addProductImageModule,
  changeProductStatus as changeProductStatusModule,
  createProduct,
  createProductShop,
  deleteProductShop,
  ensureProductImageCover,
  getProductImageRow,
  getProductInProject,
  getProductShop,
  listProductImages,
  listProductShops,
  moveProductImage as moveProductImageModule,
  removeProductImage as removeProductImageModule,
  removeProductImageCover,
  setProductImageCover as setProductImageCoverModule,
  updateProduct,
  updateProductShop,
  type ProductDto,
  type ProductImageDto,
  type ProductShopDto,
  type ProductStatus,
} from "@/modules/products/public";
import { getProject } from "@/modules/projects/public";
import { AppError } from "@/shared/errors";
import type { Money } from "@/shared/money";
import {
  actorRef,
  parseOptionalMoney,
  permissionsFor,
  requireProjectPermission,
  type ApplicationActor,
} from "./actor";
import {
  getProjectRolePermissions,
  type Permission,
  type ProjectRole,
} from "@/modules/identity/public";

export interface ProductDetail {
  product: ProductDto;
  project: { id: string; title: string };
  role: ProjectRole;
  permissions: Record<Permission, boolean>;
  wishlisted: boolean;
  images: ProductImageDto[];
  shops: ProductShopDto[];
  activity: ActivityItem[];
}

export async function addProduct(
  actor: ApplicationActor,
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
    targetAmount?: string | null;
    targetCurrency?: string | null;
  },
): Promise<ProductDto> {
  await requireProjectPermission(db, actor, input.projectId, "product.manage");
  if (input.imageAssetId) {
    const asset = await getAsset(db, input.imageAssetId);
    if (!asset) throw new AppError("validation", "Image not found");
  }
  const targetPrice = parseOptionalMoney(
    input.targetAmount,
    input.targetCurrency,
    env.defaultCurrency,
  );
  return db.transaction(async (tx) => {
    const created = await createProduct(tx, {
      projectId: input.projectId,
      name: input.name,
      brand: input.brand,
      model: input.model,
      variant: input.variant,
      description: input.description,
      sourceUrl: input.sourceUrl,
      imageUrl: input.imageUrl,
      imageAssetId: input.imageAssetId,
      targetPrice,
      createdBy: actor.id,
    });
    if (input.imageAssetId) {
      await ensureProductImageCover(tx, {
        productId: created.id,
        assetId: input.imageAssetId,
        createdBy: actor.id,
      });
    }
    await recordAuditEvent(tx, {
      eventType: "product.created",
      scopeType: "product",
      projectId: input.projectId,
      productId: created.id,
      targetType: "product",
      targetId: created.id,
      actor: actorRef(actor),
      newValues: { name: created.name, status: created.status, sourceUrl: created.sourceUrl },
    });
    return created;
  });
}

function sameProduct(left: ProductDto, right: ProductDto): boolean {
  return (
    left.name === right.name &&
    left.brand === right.brand &&
    left.model === right.model &&
    left.variant === right.variant &&
    left.description === right.description &&
    left.sourceUrl === right.sourceUrl &&
    left.imageUrl === right.imageUrl &&
    left.imageAssetId === right.imageAssetId &&
    JSON.stringify(left.targetPrice) === JSON.stringify(right.targetPrice)
  );
}

export async function updateProductDetails(
  actor: ApplicationActor,
  projectId: string,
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
    targetAmount?: string | null;
    targetCurrency?: string | null;
    reason?: string | null;
  },
): Promise<ProductDto> {
  await requireProjectPermission(db, actor, projectId, "product.manage");
  const before = await getProductInProject(db, projectId, productId);
  if (!before) throw new AppError("not_found", "Product not found");

  const changes: {
    name?: string;
    brand?: string | null;
    model?: string | null;
    variant?: string | null;
    description?: string | null;
    sourceUrl?: string | null;
    imageUrl?: string | null;
    imageAssetId?: string | null;
    targetPrice?: Money | null;
  } = {};
  if (input.name !== undefined) changes.name = input.name;
  if (input.brand !== undefined) changes.brand = input.brand;
  if (input.model !== undefined) changes.model = input.model;
  if (input.variant !== undefined) changes.variant = input.variant;
  if (input.description !== undefined) changes.description = input.description;
  if (input.sourceUrl !== undefined) changes.sourceUrl = input.sourceUrl;
  if (input.imageUrl !== undefined) changes.imageUrl = input.imageUrl;
  if (input.imageAssetId !== undefined) {
    if (input.imageAssetId) {
      const asset = await getAsset(db, input.imageAssetId);
      if (!asset) throw new AppError("validation", "Image not found");
    }
    changes.imageAssetId = input.imageAssetId;
  }
  if (input.targetAmount !== undefined) {
    changes.targetPrice = parseOptionalMoney(
      input.targetAmount,
      input.targetCurrency,
      env.defaultCurrency,
    );
  } else if (input.targetCurrency !== undefined) {
    throw new AppError("validation", "Enter a target price or clear it");
  }

  if (Object.keys(changes).length === 0) return before;
  return db.transaction(async (tx) => {
    let updated = await updateProduct(tx, productId, changes);
    if (input.imageAssetId !== undefined) {
      if (input.imageAssetId) {
        await ensureProductImageCover(tx, {
          productId,
          assetId: input.imageAssetId,
          createdBy: actor.id,
        });
      } else {
        await removeProductImageCover(tx, productId);
      }
      updated = (await getProductInProject(tx, projectId, productId)) as ProductDto;
    }
    if (sameProduct(before, updated)) return before;
    await recordAuditEvent(tx, {
      eventType: "product.updated",
      scopeType: "product",
      projectId,
      productId,
      targetType: "product",
      targetId: productId,
      actor: actorRef(actor),
      previousValues: before,
      newValues: updated,
      reason: input.reason ?? null,
    });
    return updated;
  });
}

export async function changeProductStatus(
  actor: ApplicationActor,
  projectId: string,
  productId: string,
  status: ProductStatus,
  reason?: string | null,
): Promise<ProductDto> {
  await requireProjectPermission(db, actor, projectId, "product.select");
  const before = await getProductInProject(db, projectId, productId);
  if (!before) throw new AppError("not_found", "Product not found");
  if (before.status === status) return before;
  return db.transaction(async (tx) => {
    const updated = await changeProductStatusModule(tx, productId, status);
    await recordAuditEvent(tx, {
      eventType: "product.status_changed",
      scopeType: "product",
      projectId,
      productId,
      targetType: "product",
      targetId: productId,
      actor: actorRef(actor),
      previousValues: { status: before.status, productName: before.name },
      newValues: { status: updated.status, productName: before.name },
      reason: reason ?? null,
    });
    return updated;
  });
}

export async function getProductDetail(
  actor: ApplicationActor,
  projectId: string,
  productId: string,
): Promise<ProductDetail> {
  const role = await requireProjectPermission(db, actor, projectId, "product.read");
  const product = await getProductInProject(db, projectId, productId);
  if (!product) throw new AppError("not_found", "Product not found");
  const project = await getProject(db, projectId);
  if (!project) throw new AppError("not_found", "Project not found");
  const wishlisted = await isProductTagged(db, productId);
  const images = await listProductImages(db, productId);
  const shops = await listProductShops(db, productId);
  const activity = await listActivityForProduct(db, projectId, productId, 200);
  return {
    product,
    project: { id: project.id, title: project.title },
    role,
    permissions: permissionsFor(await getProjectRolePermissions(db, role), actor.scopes),
    wishlisted,
    images,
    shops,
    activity,
  };
}

export async function addProductShop(
  actor: ApplicationActor,
  projectId: string,
  productId: string,
  input: {
    name: string;
    url: string;
    price?: string | null;
    currency?: string | null;
  },
): Promise<ProductShopDto> {
  await requireProjectPermission(db, actor, projectId, "product.manage");
  const product = await getProductInProject(db, projectId, productId);
  if (!product) throw new AppError("not_found", "Product not found");
  const price = parseOptionalMoney(input.price, input.currency, env.defaultCurrency);
  return db.transaction(async (tx) => {
    const shop = await createProductShop(tx, {
      productId,
      name: input.name,
      url: input.url,
      price,
      createdBy: actor.id,
    });
    await recordAuditEvent(tx, {
      eventType: "product.shop_added",
      scopeType: "product",
      projectId,
      productId,
      targetType: "product_shop",
      targetId: shop.id,
      actor: actorRef(actor),
      newValues: { shopName: shop.name, shopUrl: shop.url, price: shop.price },
    });
    return shop;
  });
}

export async function changeProductShop(
  actor: ApplicationActor,
  projectId: string,
  productId: string,
  shopId: string,
  input: {
    name?: string;
    url?: string;
    price?: string | null;
    currency?: string | null;
  },
): Promise<ProductShopDto> {
  await requireProjectPermission(db, actor, projectId, "product.manage");
  const shop = await getProductShop(db, shopId);
  if (!shop || shop.productId !== productId) throw new AppError("not_found", "Shop not found");
  const price =
    input.price !== undefined || input.currency !== undefined
      ? parseOptionalMoney(input.price ?? null, input.currency, env.defaultCurrency)
      : undefined;
  return db.transaction(async (tx) => {
    const updated = await updateProductShop(tx, shopId, {
      name: input.name,
      url: input.url,
      price,
    });
    await recordAuditEvent(tx, {
      eventType: "product.shop_updated",
      scopeType: "product",
      projectId,
      productId,
      targetType: "product_shop",
      targetId: shopId,
      actor: actorRef(actor),
      previousValues: { shopName: shop.name, shopUrl: shop.url, price: shop.price },
      newValues: { shopName: updated.name, shopUrl: updated.url, price: updated.price },
    });
    return updated;
  });
}

export async function removeProductShop(
  actor: ApplicationActor,
  projectId: string,
  productId: string,
  shopId: string,
): Promise<void> {
  await requireProjectPermission(db, actor, projectId, "product.manage");
  const shop = await getProductShop(db, shopId);
  if (!shop || shop.productId !== productId) throw new AppError("not_found", "Shop not found");
  await db.transaction(async (tx) => {
    await deleteProductShop(tx, shopId);
    await recordAuditEvent(tx, {
      eventType: "product.shop_removed",
      scopeType: "product",
      projectId,
      productId,
      targetType: "product_shop",
      targetId: shopId,
      actor: actorRef(actor),
      previousValues: { shopName: shop.name, shopUrl: shop.url, price: shop.price },
    });
  });
}

async function requireProductImage(
  actor: ApplicationActor,
  projectId: string,
  productId: string,
  imageId: string,
): Promise<ProductImageDto> {
  await requireProjectPermission(db, actor, projectId, "product.manage");
  const product = await getProductInProject(db, projectId, productId);
  if (!product) throw new AppError("not_found", "Product not found");
  const image = await getProductImageRow(db, imageId);
  if (!image || image.productId !== productId) throw new AppError("not_found", "Image not found");
  return image;
}

export async function addProductImage(
  actor: ApplicationActor,
  projectId: string,
  productId: string,
  assetId: string,
): Promise<ProductImageDto> {
  await requireProjectPermission(db, actor, projectId, "product.manage");
  const product = await getProductInProject(db, projectId, productId);
  if (!product) throw new AppError("not_found", "Product not found");
  const asset = await getAsset(db, assetId);
  if (!asset) throw new AppError("validation", "Image not found");
  return db.transaction(async (tx) => {
    const image = await addProductImageModule(tx, {
      productId,
      assetId,
      createdBy: actor.id,
    });
    await recordAuditEvent(tx, {
      eventType: "product.image_added",
      scopeType: "product",
      projectId,
      productId,
      targetType: "product_image",
      targetId: image.id,
      actor: actorRef(actor),
      newValues: { assetId },
    });
    return image;
  });
}

export async function setProductImageCover(
  actor: ApplicationActor,
  projectId: string,
  productId: string,
  imageId: string,
): Promise<ProductImageDto> {
  await requireProductImage(actor, projectId, productId, imageId);
  return db.transaction(async (tx) => {
    const image = await setProductImageCoverModule(tx, productId, imageId);
    await recordAuditEvent(tx, {
      eventType: "product.image_cover_changed",
      scopeType: "product",
      projectId,
      productId,
      targetType: "product_image",
      targetId: image.id,
      actor: actorRef(actor),
      newValues: { assetId: image.assetId },
    });
    return image;
  });
}

export async function removeProductImage(
  actor: ApplicationActor,
  projectId: string,
  productId: string,
  imageId: string,
): Promise<void> {
  await requireProductImage(actor, projectId, productId, imageId);
  await db.transaction(async (tx) => {
    await removeProductImageModule(tx, productId, imageId);
    await recordAuditEvent(tx, {
      eventType: "product.image_removed",
      scopeType: "product",
      projectId,
      productId,
      targetType: "product_image",
      targetId: imageId,
      actor: actorRef(actor),
    });
  });
}

export async function moveProductImage(
  actor: ApplicationActor,
  projectId: string,
  productId: string,
  imageId: string,
  direction: "up" | "down",
): Promise<void> {
  await requireProductImage(actor, projectId, productId, imageId);
  await db.transaction(async (tx) => {
    await moveProductImageModule(tx, productId, imageId, direction);
    await recordAuditEvent(tx, {
      eventType: "product.image_reordered",
      scopeType: "product",
      projectId,
      productId,
      targetType: "product_image",
      targetId: imageId,
      actor: actorRef(actor),
      newValues: { direction },
    });
  });
}
