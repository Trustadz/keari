"use client";

import { QualificationControl } from "./QualificationControl";
import { MOSCOW_LABELS, MOSCOW_ORDER } from "./labels";
import type { ResearchProduct, ResearchRequirement } from "./research-types";
import ui from "@/styles/ui.module.css";
import styles from "./product-page.module.css";

export function ProductRequirements({
  product,
  requirements,
  canQualify,
}: {
  product: ResearchProduct;
  requirements: ResearchRequirement[];
  canQualify: boolean;
}) {
  return (
    <div className={ui.stack}>
      {requirements.length === 0 ? <p className={ui.muted}>No requirements.</p> : null}
      {MOSCOW_ORDER.map((moscow) => {
        const group = requirements.filter((requirement) => requirement.moscow === moscow);
        if (group.length === 0) return null;
        return (
          <section key={moscow} className={styles.requirementGroup}>
            <h3 className={styles.groupTitle}>{MOSCOW_LABELS[moscow]}</h3>
            {group.map((requirement) => {
              const qualification = requirement.qualifications.find(
                (item) => item.productId === product.id,
              );
              return (
                <article key={requirement.id} className={styles.requirementRow}>
                  <div className={styles.requirementMain}>
                    <span className={styles.requirementText}>{requirement.text}</span>
                    {requirement.expectedValue ? (
                      <div className={styles.requirementMeta}>
                        <span className={styles.expectedValue}>{requirement.expectedValue}</span>
                      </div>
                    ) : null}
                  </div>
                  <div className={styles.requirementQualification}>
                    <QualificationControl
                      requirement={requirement}
                      product={product}
                      qualification={qualification}
                      canQualify={canQualify}
                    />
                  </div>
                </article>
              );
            })}
          </section>
        );
      })}
    </div>
  );
}
