"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { SpecificationClaim } from "./SpecificationClaim";
import { apiRequest } from "./api";
import type {
  ResearchProduct,
  ResearchSource,
  ResearchSpecField,
  ResearchSpecification,
} from "./research-types";
import ui from "@/styles/ui.module.css";
import styles from "./product-page.module.css";

export function ProductSpecifications({
  projectId,
  product,
  specs,
  fields,
  sources,
  canContribute,
}: {
  projectId: string;
  product: ResearchProduct;
  specs: ResearchSpecification[];
  fields: ResearchSpecField[];
  sources: ResearchSource[];
  canContribute: boolean;
}) {
  const router = useRouter();
  const [label, setLabel] = useState("");
  const [value, setValue] = useState("");
  const [unit, setUnit] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [sourceTitle, setSourceTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fieldById = new Map(fields.map((field) => [field.id, field]));
  const sourceById = new Map(sources.map((source) => [source.id, source]));

  async function add(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await apiRequest(`/api/v1/projects/${projectId}/specifications`, {
        method: "POST",
        body: {
          productId: product.id,
          label,
          value,
          unit: unit || null,
          source: sourceUrl
            ? { url: sourceUrl, title: sourceTitle || null, publisher: null }
            : null,
        },
      });
      setLabel("");
      setValue("");
      setUnit("");
      setSourceUrl("");
      setSourceTitle("");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not add the specification.");
    } finally {
      setBusy(false);
    }
  }

  const groups = new Map<string, ResearchSpecification[]>();
  for (const spec of specs) {
    const list = groups.get(spec.fieldId) ?? [];
    list.push(spec);
    groups.set(spec.fieldId, list);
  }

  return (
    <div className={ui.stack}>
      {specs.length === 0 ? <p className={ui.muted}>No specifications.</p> : null}
      <dl className={styles.specList}>
        {[...groups.entries()].map(([fieldId, claims]) => {
          const field = fieldById.get(fieldId);
          if (!field) return null;
          const values = new Set(
            claims.map((claim) => `${claim.value.trim()}\u0000${claim.unit?.trim() ?? ""}`),
          );
          const conflicting = values.size > 1;
          return (
            <div key={fieldId} className={styles.specRow}>
              <dt className={styles.specField}>{field.label}</dt>
              <dd className={styles.specClaims}>
                {claims.map((claim) => (
                  <SpecificationClaim
                    key={claim.id}
                    spec={claim}
                    field={field}
                    product={product}
                    source={claim.sourceId ? (sourceById.get(claim.sourceId) ?? null) : null}
                    conflicting={conflicting}
                    canContribute={canContribute}
                    showFieldLabel={false}
                    showSource={false}
                  />
                ))}
              </dd>
            </div>
          );
        })}
      </dl>
      {canContribute ? (
        <details className={styles.disclosure}>
          <summary>Add specification</summary>
          <form className={styles.specForm} onSubmit={(event) => void add(event)}>
            <div className={styles.specAddRow}>
              <div className={ui.field}>
                <label className={ui.label} htmlFor="product-spec-label">
                  Specification
                </label>
                <input
                  id="product-spec-label"
                  className={ui.input}
                  list="product-spec-field-labels"
                  value={label}
                  onChange={(event) => setLabel(event.currentTarget.value)}
                  required
                />
                <datalist id="product-spec-field-labels">
                  {fields.map((field) => (
                    <option key={field.id} value={field.label} />
                  ))}
                </datalist>
              </div>
              <div className={ui.field}>
                <label className={ui.label} htmlFor="product-spec-value">
                  Value
                </label>
                <input
                  id="product-spec-value"
                  className={ui.input}
                  value={value}
                  onChange={(event) => setValue(event.currentTarget.value)}
                  required
                />
              </div>
              <div className={ui.field}>
                <label className={ui.label} htmlFor="product-spec-unit">
                  Unit
                </label>
                <input
                  id="product-spec-unit"
                  className={ui.input}
                  value={unit}
                  onChange={(event) => setUnit(event.currentTarget.value)}
                />
              </div>
              <button type="submit" className={`${ui.button} ${ui.buttonPrimary}`} disabled={busy}>
                {busy ? "Adding…" : "Add"}
              </button>
            </div>
            <details className={styles.sourceDisclosure}>
              <summary>Source</summary>
              <div className={styles.sourceRow}>
                <div className={ui.field}>
                  <label className={ui.label} htmlFor="product-spec-source-url">
                    Source URL
                  </label>
                  <input
                    id="product-spec-source-url"
                    className={ui.input}
                    type="url"
                    value={sourceUrl}
                    onChange={(event) => setSourceUrl(event.currentTarget.value)}
                  />
                </div>
                <div className={ui.field}>
                  <label className={ui.label} htmlFor="product-spec-source-title">
                    Source title
                  </label>
                  <input
                    id="product-spec-source-title"
                    className={ui.input}
                    value={sourceTitle}
                    onChange={(event) => setSourceTitle(event.currentTarget.value)}
                  />
                </div>
              </div>
            </details>
            {error ? (
              <p className={ui.error} role="alert">
                {error}
              </p>
            ) : null}
          </form>
        </details>
      ) : null}
    </div>
  );
}
