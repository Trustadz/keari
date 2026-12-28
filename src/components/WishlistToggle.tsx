"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { apiRequest } from "./api";
import ui from "@/styles/ui.module.css";

export function WishlistToggle({
  projectId,
  productId,
  tagged,
  canManage,
}: {
  projectId: string;
  productId: string;
  tagged: boolean;
  canManage: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!canManage) return null;

  async function toggle() {
    setBusy(true);
    setError(null);
    try {
      await apiRequest(`/api/v1/projects/${projectId}/products/${productId}/wishlist`, {
        method: tagged ? "DELETE" : "POST",
      });
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not update the wishlist.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <span className={ui.cluster}>
      <button
        type="button"
        className={`${ui.button} ${tagged ? ui.buttonPrimary : ui.buttonSecondary} ${ui.buttonSmall}`}
        aria-pressed={tagged}
        onClick={() => void toggle()}
        disabled={busy}
      >
        <Heart size={14} aria-hidden="true" fill={tagged ? "currentColor" : "none"} />
        {tagged ? "Remove from wishlist" : "Add to wishlist"}
      </button>
      {error ? (
        <span className={ui.error} role="alert">
          {error}
        </span>
      ) : null}
    </span>
  );
}
