import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { env } from "@/platform/env";
import { actorFromUser } from "@/application/actor";
import { listWishlist } from "@/application/wishlist";
import { getSessionUser } from "@/composition/session";
import { formatMoney } from "@/shared/money";
import { CaptureLauncher } from "@/components/CaptureLauncher";
import { WishlistToggle } from "@/components/WishlistToggle";
import {
  PRODUCT_STATUS_LABELS,
  PROJECT_ROLE_LABELS,
  WORKFLOW_LABELS,
} from "@/components/labels";
import styles from "./wishlist.module.css";
import ui from "@/styles/ui.module.css";

export const metadata: Metadata = { title: "Wishlist" };
export const dynamic = "force-dynamic";

export default async function WishlistPage() {
  const user = await getSessionUser(await headers());
  if (!user) redirect("/login");
  const actor = actorFromUser(user);
  const entries = await listWishlist(actor);

  return (
    <div className={ui.pageNarrow}>
      <header className={ui.pageHeader}>
        <div>
          <h1 className={ui.pageTitle}>Wishlist</h1>
        </div>
        <CaptureLauncher defaultCurrency={env.defaultCurrency} label="Capture" />
      </header>

      {entries.length === 0 ? (
        <div className={ui.empty}>
          <h2 className={ui.emptyTitle}>Wishlist is empty</h2>
          <div className={ui.cluster} style={{ justifyContent: "center", marginTop: "1rem" }}>
            <Link href="/projects" className={`${ui.button} ${ui.buttonPrimary}`}>
              Go to projects
            </Link>
          </div>
        </div>
      ) : (
        <div className={styles.entries}>
          {entries.map((entry) => (
            <section key={entry.project.id} className={`${ui.panel} ${styles.entry}`}>
              <div className={ui.panelPad}>
                <div className={styles.entryHeader}>
                  <div>
                    <h2 className={styles.entryTitle}>
                      <Link href={`/projects/${entry.project.id}`}>{entry.project.title}</Link>
                    </h2>
                    <div className={styles.pref}>
                      <span className={`${ui.badge} ${ui.badgePrimary}`}>
                        {WORKFLOW_LABELS[entry.project.workflow]}
                      </span>
                      <span className={`${ui.badge} ${ui.badgeMuted}`}>
                        {PROJECT_ROLE_LABELS[entry.role]}
                      </span>
                      {entry.project.workflow === "purchased" ? (
                        <span className={`${ui.badge} ${ui.badgeSuccess}`}>Completed</span>
                      ) : null}
                    </div>
                  </div>
                  <Link href={`/projects/${entry.project.id}`} className={ui.link}>
                    Open project
                  </Link>
                </div>
                <div className={ui.stack}>
                  {entry.products.map((product) => (
                    <article key={product.id} className={styles.product}>
                      <div className={styles.productTop}>
                        <div>
                          <h3 className={styles.productName}>
                            <Link
                              href={`/projects/${entry.project.id}/products/${product.id}`}
                            >
                              {product.name}
                            </Link>
                          </h3>
                          <p className={styles.productMeta}>
                            {product.brand || product.model
                              ? `${[product.brand, product.model].filter(Boolean).join(" · ")} · `
                              : ""}
                            {product.targetPrice
                              ? `Target ${formatMoney(product.targetPrice)}`
                              : "No target price"}
                          </p>
                          <span className={`${ui.badge} ${ui.badgeMuted}`}>
                            {PRODUCT_STATUS_LABELS[product.status]}
                          </span>
                        </div>
                        <div className={styles.productActions}>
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
                          <WishlistToggle
                            projectId={entry.project.id}
                            productId={product.id}
                            tagged
                            canManage={entry.permissions["wishlist.manage"]}
                          />
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
