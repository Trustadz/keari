import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { env } from "@/platform/env";
import { actorFromUser } from "@/application/actor";
import { getProductDetail } from "@/application/products";
import { getResearchDetail } from "@/application/research";
import { getSessionUser } from "@/composition/session";
import { formatMoney, moneyToInput } from "@/shared/money";
import { productImageUrl } from "@/shared/media";
import { isAppError } from "@/shared/errors";
import { ActivityTabs } from "@/components/ActivityTabs";
import { InlineText } from "@/components/InlineText";
import { ProductFormDialog } from "@/components/ProductFormDialog";
import { ProductImageGallery } from "@/components/ProductImageGallery";
import { ProductRequirements } from "@/components/ProductRequirements";
import { ProductSpecifications } from "@/components/ProductSpecifications";
import { ProductShops } from "@/components/ProductShops";
import { ProductStatusActions } from "@/components/ProductStatusActions";
import { WishlistToggle } from "@/components/WishlistToggle";
import { ReviewWorkspace } from "@/components/ReviewWorkspace";
import { PRODUCT_STATUS_LABELS, PROJECT_ROLE_LABELS } from "@/components/labels";
import { toActivityViews } from "../../../../activity-view";
import styles from "@/components/product-page.module.css";
import ui from "@/styles/ui.module.css";

export const metadata: Metadata = { title: "Product" };
export const dynamic = "force-dynamic";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ projectId: string; productId: string }>;
}) {
  const user = await getSessionUser(await headers());
  if (!user) redirect("/login");
  const actor = actorFromUser(user);
  const { projectId, productId } = await params;

  let detail;
  try {
    detail = await getProductDetail(actor, projectId, productId);
  } catch (error) {
    if (isAppError(error) && (error.code === "not_found" || error.code === "forbidden")) {
      notFound();
    }
    throw error;
  }

  const { product, project, permissions, images, shops, wishlisted } = detail;
  const research = permissions["requirement.read"]
    ? await getResearchDetail(actor, projectId)
    : null;
  const productSpecs = research?.specifications.filter((spec) => spec.productId === product.id) ?? [];
  const productReviews =
    research?.reviews.filter(
      (review) => review.productId === product.id || review.productId === null,
    ) ?? [];
  const activity = toActivityViews(detail.activity, {
    projectTitles: new Map([[project.id, project.title]]),
    productNames: new Map([[product.id, product.name]]),
  });
  const productFormValues = {
    id: product.id,
    name: product.name,
    brand: product.brand,
    model: product.model,
    variant: product.variant,
    description: product.description,
    sourceUrl: product.sourceUrl,
    imageUrl: product.imageUrl,
    imageAssetId: product.imageAssetId,
    imagePreviewUrl: productImageUrl(project.id, product.id, product.imageAssetId),
    targetAmount: product.targetPrice ? moneyToInput(product.targetPrice) : null,
    targetCurrency: product.targetPrice?.currency ?? env.defaultCurrency,
  };
  const productImage = product.imageAssetId
    ? productImageUrl(project.id, product.id, product.imageAssetId)
    : product.imageUrl;

  return (
    <div className={`${ui.page} ${styles.productPage}`}>
      <Link href={`/projects/${project.id}`} className={styles.backLink}>
        <ArrowLeft size={15} aria-hidden="true" /> {project.title}
      </Link>

      <header className={styles.hero}>
        <div className={`${styles.glassPanel} ${styles.gallery}`}>
          <ProductImageGallery
            projectId={project.id}
            productId={product.id}
            productName={product.name}
            images={images.map((image) => ({
              id: image.id,
              assetId: image.assetId,
              position: image.position,
            }))}
            fallbackImageUrl={productImage}
            canManage={permissions["product.manage"]}
          />
        </div>

        <div className={`${styles.glassPanel} ${styles.heroInfo}`}>
          <div className={styles.eyebrow}>
            <span className={`${ui.badge} ${ui.badgeMuted}`}>
              {PRODUCT_STATUS_LABELS[product.status]}
            </span>
            <span className={`${ui.badge} ${ui.badgeMuted}`}>
              {PROJECT_ROLE_LABELS[detail.role]}
            </span>
            {product.brand || product.model ? (
              <span>{[product.brand, product.model].filter(Boolean).join(" · ")}</span>
            ) : null}
          </div>

          <h1 className={styles.title}>
            <InlineText
              value={product.name}
              label="product name"
              endpoint={`/api/v1/projects/${project.id}/products/${product.id}`}
              field="name"
              editable={permissions["product.manage"]}
            />
          </h1>

          <div className={styles.priceRow}>
            <span className={styles.priceLabel}>Target</span>
            <span className={styles.price}>
              {product.targetPrice ? formatMoney(product.targetPrice) : "—"}
            </span>
          </div>

          {product.description ? (
            <p className={styles.description}>{product.description}</p>
          ) : null}

          <div className={styles.meta}>
            {product.variant ? (
              <span className={`${ui.badge} ${ui.badgeMuted}`}>Variant {product.variant}</span>
            ) : null}
            {product.sourceUrl ? (
              <a
                href={product.sourceUrl}
                target="_blank"
                rel="noreferrer noopener"
                className={ui.link}
              >
                Official product page
              </a>
            ) : null}
          </div>

          <ProductStatusActions
            key={product.status}
            projectId={project.id}
            productId={product.id}
            status={product.status}
            canSelect={permissions["product.select"]}
          />

          <div className={styles.heroActions}>
            <WishlistToggle
              projectId={project.id}
              productId={product.id}
              tagged={wishlisted}
              canManage={permissions["wishlist.manage"]}
            />
            {permissions["product.manage"] ? (
              <ProductFormDialog
                key={product.updatedAt.toISOString()}
                projectId={project.id}
                product={productFormValues}
                defaultCurrency={env.defaultCurrency}
              />
            ) : null}
          </div>
        </div>
      </header>

      <div className={styles.layout}>
        <div className={styles.main}>
          {research ? (
            <>
              <section className={`${styles.glassPanel} ${styles.section}`}>
                <div className={styles.sectionHeader}>
                  <h2 className={styles.sectionTitle}>Requirements</h2>
                </div>
                <ProductRequirements
                  product={product}
                  requirements={research.requirements}
                  canQualify={permissions["qualification.write"]}
                />
              </section>

              <section className={`${styles.glassPanel} ${styles.section}`}>
                <div className={styles.sectionHeader}>
                  <h2 className={styles.sectionTitle}>Specifications</h2>
                </div>
                <ProductSpecifications
                  projectId={project.id}
                  product={product}
                  specs={productSpecs}
                  fields={research.specFields}
                  sources={research.sources}
                  canContribute={permissions["research.contribute"]}
                />
              </section>

              <section className={`${styles.glassPanel} ${styles.section}`}>
                <div className={styles.sectionHeader}>
                  <h2 className={styles.sectionTitle}>Reviews</h2>
                </div>
                <ReviewWorkspace
                  projectId={project.id}
                  products={[product]}
                  reviews={productReviews}
                  sources={research.sources}
                  timeZone={env.timezone}
                  canContribute={permissions["research.contribute"]}
                />
              </section>
            </>
          ) : null}
        </div>

        <aside className={styles.side}>
          <section className={`${styles.glassPanel} ${styles.section}`}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Shops</h2>
            </div>
            <ProductShops
              projectId={project.id}
              productId={product.id}
              shops={shops}
              canManage={permissions["product.manage"]}
              defaultCurrency={env.defaultCurrency}
            />
          </section>

          <section className={`${styles.glassPanel} ${styles.section}`}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Activity</h2>
            </div>
            <ActivityTabs
              projectId={project.id}
              productId={product.id}
              items={activity}
              timeZone={env.timezone}
              currentUserId={user.id}
              canComment={permissions["activity.comment"]}
            />
          </section>
        </aside>
      </div>
    </div>
  );
}
