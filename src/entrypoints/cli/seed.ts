import { closeDb } from "@/platform/db";
import { env } from "@/platform/env";
import {
  actorFromUser,
  systemActor,
  type ApplicationActor,
} from "@/application/actor";
import {
  createUser,
  findUserByEmail,
} from "@/application/identity";
import {
  captureProject,
  changeProjectWorkflow,
  getProjectDetail,
  grantProjectAccess,
  listProjects,
  updateProjectDetails,
} from "@/application/projects";
import {
  addProduct,
  addProductShop,
  changeProductShop,
  changeProductStatus,
  getProductDetail,
  updateProductDetails,
} from "@/application/products";
import {
  addRequirement,
  addReview,
  addSpecification,
  setQualification,
} from "@/application/research";
import { uploadImage } from "@/application/media";
import { setProductWishlist } from "@/application/wishlist";
import {
  SEED_PROJECTS,
  type SeedProduct,
  type SeedRequirement,
  type SeedSource,
} from "./seed-data";

const TEST_ADMIN_EMAIL = "test-admin@keari.local";
const TEST_MEMBER_EMAIL = "test-member@keari.local";
const SEED_IMAGE_LIMIT = 5 * 1024 * 1024;

async function ensureUser(name: string, email: string, role: "admin" | "user") {
  const existing = await findUserByEmail(systemActor(), email);
  if (existing) return existing;
  return createUser(systemActor(), { name, email, role });
}

async function fetchImage(url: string): Promise<File | null> {
  try {
    const response = await fetch(url, {
      headers: { "user-agent": "Keari seed/0.1" },
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) return null;
    const contentType = (response.headers.get("content-type") ?? "").split(";")[0].trim();
    if (!["image/jpeg", "image/png", "image/webp"].includes(contentType)) return null;
    const bytes = await response.arrayBuffer();
    if (bytes.byteLength > SEED_IMAGE_LIMIT) return null;
    return new File([bytes], "seed-image", { type: contentType });
  } catch {
    return null;
  }
}

async function uploadSeedImage(actor: ApplicationActor, url: string | undefined): Promise<string | null> {
  if (!url) return null;
  const file = await fetchImage(url);
  if (!file) return null;
  const uploaded = await uploadImage(actor, file);
  return uploaded.id;
}

function source(s: SeedSource) {
  return {
    url: s.url,
    title: s.title,
    publisher: s.publisher ?? null,
    retrievedAt: "2026-12-27",
  };
}

async function seedProduct(
  actor: ApplicationActor,
  projectId: string,
  requirements: SeedRequirement[],
  requirementIds: Map<string, string>,
  data: SeedProduct,
): Promise<void> {
  const imageAssetId = await uploadSeedImage(actor, data.imageUrl);
  const product = await addProduct(actor, {
    projectId,
    name: data.name,
    brand: data.brand ?? null,
    model: data.model ?? null,
    description: data.description ?? null,
    sourceUrl: data.sourceUrl,
    imageUrl: data.imageUrl ?? null,
    imageAssetId,
    targetAmount: data.targetAmount,
    targetCurrency: "EUR",
  });
  for (const shop of data.shops ?? []) {
    await addProductShop(actor, projectId, product.id, {
      name: shop.name,
      url: shop.url,
      price: shop.price ?? null,
      currency: "EUR",
    });
  }
  for (const spec of data.specs) {
    await addSpecification(actor, projectId, {
      productId: product.id,
      label: spec.label,
      value: spec.value,
      unit: spec.unit ?? null,
      source: source(spec.source),
    });
  }
  for (const requirement of requirements) {
    const requirementId = requirementIds.get(requirement.key);
    if (!requirementId) continue;
    const status = data.qualifications[requirement.key] ?? "unknown";
    await setQualification(actor, requirementId, product.id, {
      status,
      note: data.qualificationNotes?.[requirement.key] ?? null,
    });
  }
  await addReview(actor, projectId, {
    productId: product.id,
    title: data.review.title,
    summary: data.review.summary,
    observations: data.review.observations ?? null,
    limitations: data.review.limitations ?? null,
    source: source(data.review.source),
  });
  if (data.status !== "candidate") {
    await changeProductStatus(actor, projectId, product.id, data.status);
  }
  if (data.wishlist) {
    await setProductWishlist(actor, projectId, product.id, true);
  }
}

async function refreshSeedImages(actor: ApplicationActor): Promise<void> {
  const existing = await listProjects(actor, { scope: "all" });
  const byTitle = new Map(existing.map((summary) => [summary.project.title, summary.project.id]));
  let updated = 0;
  for (const projectData of SEED_PROJECTS) {
    const projectId = byTitle.get(projectData.title);
    if (!projectId) continue;
    const detail = await getProjectDetail(actor, projectId);
    const coverImageId = await uploadSeedImage(actor, projectData.coverImageUrl);
    if (coverImageId) {
      await updateProjectDetails(actor, projectId, { imageAssetId: coverImageId });
    }
    for (const seedProduct of projectData.products) {
      if (!seedProduct.imageUrl) continue;
      const product = detail.products.find((item) => item.name === seedProduct.name);
      if (!product) continue;
      const imageAssetId = await uploadSeedImage(actor, seedProduct.imageUrl);
      if (imageAssetId) {
        await updateProductDetails(actor, projectId, product.id, { imageAssetId });
      }
    }
    updated += 1;
  }
  console.log(`Image refresh complete: ${updated} project(s) updated.`);
}

async function refreshSeedStatuses(actor: ApplicationActor): Promise<void> {
  const existing = await listProjects(actor, { scope: "all" });
  const byTitle = new Map(existing.map((summary) => [summary.project.title, summary.project.id]));
  let updated = 0;
  for (const projectData of SEED_PROJECTS) {
    const projectId = byTitle.get(projectData.title);
    if (!projectId) continue;
    const detail = await getProjectDetail(actor, projectId);
    for (const seedProduct of projectData.products) {
      const product = detail.products.find((item) => item.name === seedProduct.name);
      if (!product || product.status === seedProduct.status) continue;
      await changeProductStatus(actor, projectId, product.id, seedProduct.status);
      updated += 1;
    }
  }
  console.log(`Status refresh complete: ${updated} product(s) updated.`);
}


async function refreshSeedShops(actor: ApplicationActor): Promise<void> {
  const existing = await listProjects(actor, { scope: "all" });
  const byTitle = new Map(existing.map((summary) => [summary.project.title, summary.project.id]));
  let updated = 0;
  for (const projectData of SEED_PROJECTS) {
    const projectId = byTitle.get(projectData.title);
    if (!projectId) continue;
    const projectDetail = await getProjectDetail(actor, projectId);
    for (const seedProduct of projectData.products) {
      const product = projectDetail.products.find((item) => item.name === seedProduct.name);
      if (!product) continue;
      if (product.sourceUrl !== seedProduct.sourceUrl) {
        await updateProductDetails(actor, projectId, product.id, {
          sourceUrl: seedProduct.sourceUrl,
        });
        updated += 1;
      }
      const detail = await getProductDetail(actor, projectId, product.id);
      for (const shop of seedProduct.shops ?? []) {
        const current = detail.shops.find((item) => item.name === shop.name);
        if (!current) {
          await addProductShop(actor, projectId, product.id, {
            name: shop.name,
            url: shop.url,
            price: shop.price ?? null,
            currency: "EUR",
          });
          updated += 1;
        } else {
          const currentPrice = current.price ? String(current.price.amountMinor / 100) : null;
          if (current.url !== shop.url || currentPrice !== (shop.price ?? null)) {
            await changeProductShop(actor, projectId, product.id, current.id, {
              url: shop.url,
              price: shop.price ?? null,
              currency: "EUR",
            });
            updated += 1;
          }
        }
      }
    }
  }
  console.log(`Shop refresh complete: ${updated} item(s) updated.`);
}


async function refreshSeedWishlist(actor: ApplicationActor): Promise<void> {
  const existing = await listProjects(actor, { scope: "all" });
  const byTitle = new Map(existing.map((summary) => [summary.project.title, summary.project.id]));
  let updated = 0;
  for (const projectData of SEED_PROJECTS) {
    const projectId = byTitle.get(projectData.title);
    if (!projectId) continue;
    const detail = await getProjectDetail(actor, projectId);
    for (const seedProduct of projectData.products) {
      if (!seedProduct.wishlist) continue;
      const product = detail.products.find((item) => item.name === seedProduct.name);
      if (!product) continue;
      const productDetail = await getProductDetail(actor, projectId, product.id);
      if (!productDetail.wishlisted) {
        await setProductWishlist(actor, projectId, product.id, true);
        updated += 1;
      }
    }
  }
  console.log(`Wishlist refresh complete: ${updated} product(s) updated.`);
}

async function main(): Promise<void> {
  if (!env.testEnvironment) {
    throw new Error("Refusing to seed outside the test environment (TEST_ENVIRONMENT=true).");
  }
  if (process.env.SEED_CONFIRM !== "1") {
    throw new Error("Set SEED_CONFIRM=1 to seed the disposable review database.");
  }

  const adminUser = await ensureUser("Test Admin", TEST_ADMIN_EMAIL, "admin");
  const memberUser = await ensureUser("Test Member", TEST_MEMBER_EMAIL, "user");
  const admin = actorFromUser(adminUser);
  if (process.argv.includes("--refresh-images")) {
    await refreshSeedImages(admin);
    return;
  }
  if (process.argv.includes("--refresh-statuses")) {
    await refreshSeedStatuses(admin);
    return;
  }
  if (process.argv.includes("--refresh-shops")) {
    await refreshSeedShops(admin);
    return;
  }
  if (process.argv.includes("--refresh-wishlist")) {
    await refreshSeedWishlist(admin);
    return;
  }
  const existing = await listProjects(admin, { scope: "all" });
  const existingTitles = new Set(existing.map((summary) => summary.project.title));

  let created = 0;
  for (const projectData of SEED_PROJECTS) {
    if (existingTitles.has(projectData.title)) continue;
    const project = await captureProject(admin, {
      title: projectData.title,
      description: projectData.description,
      budgetAmount: projectData.budgetAmount,
      budgetCurrency: "EUR",
      blockerNote: projectData.blockerNote ?? null,
    });
    await changeProjectWorkflow(admin, project.id, projectData.workflow);
    const coverImageId = await uploadSeedImage(admin, projectData.coverImageUrl);
    if (coverImageId) {
      await updateProjectDetails(admin, project.id, { imageAssetId: coverImageId });
    }
    await grantProjectAccess(admin, project.id, memberUser.id, "viewer");

    const requirementIds = new Map<string, string>();
    for (const requirement of projectData.requirements) {
      const createdRequirement = await addRequirement(admin, project.id, {
        text: requirement.text,
        expectedValue: requirement.expectedValue ?? null,
        moscow: requirement.moscow,
      });
      requirementIds.set(requirement.key, createdRequirement.id);
    }
    for (const product of projectData.products) {
      await seedProduct(admin, project.id, projectData.requirements, requirementIds, product);
    }
    created += 1;
    console.log(`Seeded ${projectData.title}`);
  }

  console.log(`Seed complete: ${created} new project(s), ${SEED_PROJECTS.length} total in the dataset.`);
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDb().catch(() => undefined);
  });
