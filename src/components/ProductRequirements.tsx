"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AddRequirementForm } from "./AddRequirementForm";
import { InlineText } from "./InlineText";
import { QualificationControl } from "./QualificationControl";
import { apiRequest } from "./api";
import { MOSCOW_LABELS, MOSCOW_ORDER, type Moscow } from "./labels";
import type { ResearchProduct, ResearchRequirement } from "./research-types";
import ui from "@/styles/ui.module.css";
import styles from "./product-page.module.css";

export function ProductRequirements({
  projectId,
  product,
  requirements,
  canWrite,
  canQualify,
}: {
  projectId: string;
  product: ResearchProduct;
  requirements: ResearchRequirement[];
  canWrite: boolean;
  canQualify: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function changeMoscow(requirementId: string, moscow: Moscow) {
    setBusy(true);
    setError(null);
    try {
      await apiRequest(`/api/v1/requirements/${requirementId}`, {
        method: "PATCH",
        body: { moscow },
      });
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not change the requirement.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={ui.stack}>
      {canWrite ? <AddRequirementForm projectId={projectId} /> : null}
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
                    <InlineText
                      value={requirement.text}
                      label="requirement"
                      endpoint={`/api/v1/requirements/${requirement.id}`}
                      field="text"
                      editable={canWrite}
                      className={styles.requirementText}
                    />
                    <div className={styles.requirementMeta}>
                      <InlineText
                        value={requirement.expectedValue ?? ""}
                        label={`expected value for ${requirement.text}`}
                        endpoint={`/api/v1/requirements/${requirement.id}`}
                        field="expectedValue"
                        editable={canWrite}
                        allowEmpty
                        emptyLabel="No expected value"
                        className={styles.expectedValue}
                      />
                      {canWrite ? (
                        <select
                          aria-label={`MoSCoW for ${requirement.text}`}
                          className={`${ui.select} ${ui.selectSmall}`}
                          value={requirement.moscow}
                          disabled={busy}
                          onChange={(event) =>
                            void changeMoscow(requirement.id, event.currentTarget.value as Moscow)
                          }
                        >
                          {MOSCOW_ORDER.map((value) => (
                            <option key={value} value={value}>
                              {MOSCOW_LABELS[value]}
                            </option>
                          ))}
                        </select>
                      ) : null}
                    </div>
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
      {error ? (
        <p className={ui.error} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
