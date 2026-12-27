"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { apiRequest } from "./api";
import { InlineText } from "./InlineText";
import {
  QUALIFICATION_STATUS_LABELS,
  type QualificationStatus,
} from "./labels";
import type { ResearchProduct, ResearchRequirement } from "./research-types";
import ui from "@/styles/ui.module.css";
import styles from "./research.module.css";

export function QualificationControl({
  requirement,
  product,
  qualification,
  canQualify,
}: {
  requirement: ResearchRequirement;
  product: ResearchProduct;
  qualification: ResearchRequirement["qualifications"][number] | undefined;
  canQualify: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endpoint = `/api/v1/requirements/${requirement.id}/qualifications/${product.id}`;

  async function setStatus(next: QualificationStatus | null) {
    setBusy(true);
    setError(null);
    try {
      await apiRequest(endpoint, {
        method: "PUT",
        body: { status: next, note: qualification?.note ?? null },
      });
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save the qualification.");
    } finally {
      setBusy(false);
    }
  }

  const unresolved =
    requirement.moscow === "must" &&
    (!qualification || qualification.status === "partial" || qualification.status === "unknown");

  return (
    <div>
      <label className={ui.srOnly} htmlFor={`qual-${requirement.id}-${product.id}`}>
        {product.name} assessment for {requirement.text}
      </label>
      <select
        id={`qual-${requirement.id}-${product.id}`}
        className={`${ui.select} ${ui.selectSmall}`}
        value={qualification?.status ?? ""}
        disabled={!canQualify || busy}
        onChange={(event) =>
          void setStatus((event.currentTarget.value || null) as QualificationStatus | null)
        }
      >
        <option value="">Not assessed</option>
        {Object.entries(QUALIFICATION_STATUS_LABELS).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
      {qualification ? (
        <div className={styles.flags}>
          {qualification.stale ? <span className={`${ui.badge} ${ui.badgeMuted}`}>Stale</span> : null}
          {qualification.conflict ? <span className={`${ui.badge} ${ui.badgeDanger}`}>Conflict</span> : null}
          {unresolved ? <span className={`${ui.badge} ${ui.badgeWarning}`}>Unresolved</span> : null}
        </div>
      ) : requirement.moscow === "must" ? (
        <div className={styles.flags}>
          <span className={`${ui.badge} ${ui.badgeWarning}`}>Unresolved</span>
        </div>
      ) : null}
      {qualification ? (
        <InlineText
          value={qualification.note ?? ""}
          label={`note for ${product.name}`}
          endpoint={endpoint}
          field="note"
          method="PUT"
          extraBody={{ status: qualification.status }}
          editable={canQualify}
          allowEmpty
          emptyLabel="—"
          className={styles.noteText}
        />
      ) : null}
      {error ? (
        <p className={ui.error} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
