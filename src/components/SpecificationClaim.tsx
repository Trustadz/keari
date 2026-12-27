"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Archive } from "lucide-react";
import { apiRequest } from "./api";
import { InlineText } from "./InlineText";
import type {
  ResearchProduct,
  ResearchSource,
  ResearchSpecField,
  ResearchSpecification,
} from "./research-types";
import ui from "@/styles/ui.module.css";
import styles from "./research.module.css";

function sourceLabel(source: ResearchSource): string {
  if (source.title) return source.title;
  try {
    return new URL(source.url).hostname;
  } catch {
    return source.url;
  }
}

export function SpecificationClaim({
  spec,
  field,
  product,
  source,
  conflicting,
  canContribute,
  showFieldLabel = true,
  showSource = true,
}: {
  spec: ResearchSpecification;
  field: ResearchSpecField;
  product: ResearchProduct;
  source: ResearchSource | null;
  conflicting: boolean;
  canContribute: boolean;
  showFieldLabel?: boolean;
  showSource?: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function archive() {
    if (!window.confirm(`Archive “${field.label}: ${spec.value}” for ${product.name}?`)) return;
    setBusy(true);
    setError(null);
    try {
      await apiRequest(`/api/v1/specifications/${spec.id}`, { method: "DELETE" });
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not archive the specification.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={styles.specClaim}>
      <div className={styles.specValueLine}>
        <InlineText
          value={spec.value}
          label={`specification value for ${product.name}`}
          endpoint={`/api/v1/specifications/${spec.id}`}
          field="value"
          editable={canContribute}
          className={styles.specValue}
        />
        <InlineText
          value={spec.unit ?? ""}
          label={`unit for ${product.name}`}
          endpoint={`/api/v1/specifications/${spec.id}`}
          field="unit"
          editable={canContribute}
          allowEmpty
          emptyLabel="—"
          className={styles.specUnit}
        />
        {canContribute ? (
          <button
            type="button"
            className={`${ui.button} ${ui.buttonGhost} ${ui.buttonSmall}`}
            aria-label={`Archive ${field.label} ${spec.value} for ${product.name}`}
            onClick={() => void archive()}
            disabled={busy}
          >
            <Archive size={13} aria-hidden="true" />
          </button>
        ) : null}
      </div>
      {conflicting || (showFieldLabel && field.label) || (showSource && source) ? (
        <div className={styles.specMeta}>
          {showFieldLabel ? <span className={styles.specFieldLabel}>{field.label}</span> : null}
          {showSource && source ? (
            <a href={source.url} target="_blank" rel="noreferrer" className={ui.link}>
              {sourceLabel(source)}
            </a>
          ) : null}
          {conflicting ? <span className={`${ui.badge} ${ui.badgeWarning}`}>Conflict</span> : null}
        </div>
      ) : null}
      {spec.note ? <p className={styles.specNote}>{spec.note}</p> : null}
      {error ? (
        <p className={ui.error} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

