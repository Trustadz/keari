"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { apiRequest } from "./api";
import { PRODUCT_STATUS_LABELS, PRODUCT_STATUS_ORDER, type ProductStatus } from "./labels";
import ui from "@/styles/ui.module.css";
import styles from "./product-page.module.css";

export function ProductStatusActions({
  projectId,
  productId,
  status,
  canSelect,
}: {
  projectId: string;
  productId: string;
  status: ProductStatus;
  canSelect: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function change(next: ProductStatus) {
    if (next === status) return;
    setBusy(true);
    setError(null);
    try {
      await apiRequest(`/api/v1/projects/${projectId}/products/${productId}/status`, {
        method: "POST",
        body: { status: next },
      });
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not change the product status.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={styles.statusActions}>
      {PRODUCT_STATUS_ORDER.map((option) => (
        <button
          key={option}
          type="button"
          className={
            option === status
              ? `${styles.statusButton} ${styles.statusButtonActive}`
              : styles.statusButton
          }
          aria-pressed={option === status}
          disabled={!canSelect || busy}
          onClick={() => void change(option)}
        >
          {PRODUCT_STATUS_LABELS[option]}
        </button>
      ))}
      {error ? (
        <p className={ui.error} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
