"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Star, Trash2, Upload } from "lucide-react";
import { apiRequest, apiUpload } from "./api";
import { productImageFileUrl } from "@/shared/media";
import ui from "@/styles/ui.module.css";
import styles from "./product-page.module.css";

type ImageView = {
  id: string;
  assetId: string;
  position: number;
};

export function ProductImageGallery({
  projectId,
  productId,
  productName,
  images,
  fallbackImageUrl,
  canManage,
}: {
  projectId: string;
  productId: string;
  productName: string;
  images: ImageView[];
  fallbackImageUrl: string | null;
  canManage: boolean;
}) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [activeId, setActiveId] = useState<string | null>(images[0]?.id ?? null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const active = images.find((image) => image.id === activeId) ?? images[0] ?? null;
  const activeUrl = active
    ? productImageFileUrl(projectId, productId, active.id)
    : fallbackImageUrl;
  const coverId = images[0]?.id ?? null;

  async function uploadImage(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const uploaded = await apiUpload(file);
      const image = await apiRequest<ImageView>(
        `/api/v1/projects/${projectId}/products/${productId}/images`,
        { method: "POST", body: { assetId: uploaded.id } },
      );
      setActiveId(image.id);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not upload the image.");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function setCover(image: ImageView) {
    setBusy(true);
    setError(null);
    try {
      await apiRequest(`/api/v1/projects/${projectId}/products/${productId}/images/${image.id}/cover`, {
        method: "POST",
      });
      setActiveId(image.id);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not set the cover image.");
    } finally {
      setBusy(false);
    }
  }

  async function move(image: ImageView, direction: "up" | "down") {
    setBusy(true);
    setError(null);
    try {
      await apiRequest(`/api/v1/projects/${projectId}/products/${productId}/images/${image.id}/move`, {
        method: "POST",
        body: { direction },
      });
      setActiveId(image.id);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not reorder the images.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(image: ImageView) {
    if (!window.confirm("Remove this image?")) return;
    setBusy(true);
    setError(null);
    try {
      await apiRequest(`/api/v1/projects/${projectId}/products/${productId}/images/${image.id}`, {
        method: "DELETE",
      });
      setActiveId(null);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not remove the image.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={ui.stack}>
      {activeUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={activeUrl} alt={productName} className={styles.heroImage} />
      ) : (
        <span className={styles.placeholder} aria-hidden="true">
          {productName.slice(0, 1).toUpperCase()}
        </span>
      )}
      {images.length > 0 ? (
        <div className={styles.thumbs}>
          {images.map((image, index) => (
            <button
              key={image.id}
              type="button"
              className={
                image.id === active?.id
                  ? `${styles.thumbButton} ${styles.thumbButtonActive}`
                  : styles.thumbButton
              }
              aria-label={`View image ${index + 1}`}
              onClick={() => setActiveId(image.id)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={productImageFileUrl(projectId, productId, image.id)}
                alt=""
                className={styles.thumb}
              />
              {image.id === coverId ? <span className={styles.thumbBadge}>Cover</span> : null}
            </button>
          ))}
        </div>
      ) : null}
      {canManage ? (
        <div className={styles.imageControls}>
          <label className={`${ui.button} ${ui.buttonSecondary} ${ui.buttonSmall}`} htmlFor="product-image-upload">
            <Upload size={14} aria-hidden="true" /> Add image
          </label>
          <input
            ref={fileRef}
            id="product-image-upload"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className={ui.srOnly}
            onChange={(event) => void uploadImage(event)}
            disabled={busy}
          />
          {active ? (
            <>
              {active.id !== coverId ? (
                <button
                  type="button"
                  className={`${ui.button} ${ui.buttonGhost} ${ui.buttonSmall}`}
                  onClick={() => void setCover(active)}
                  disabled={busy}
                >
                  <Star size={14} aria-hidden="true" /> Set cover
                </button>
              ) : null}
              {active.position > 0 ? (
                <button
                  type="button"
                  className={`${ui.button} ${ui.buttonGhost} ${ui.buttonSmall}`}
                  aria-label="Move image left"
                  onClick={() => void move(active, "up")}
                  disabled={busy}
                >
                  <ArrowLeft size={14} aria-hidden="true" />
                </button>
              ) : null}
              {active.position < images.length - 1 ? (
                <button
                  type="button"
                  className={`${ui.button} ${ui.buttonGhost} ${ui.buttonSmall}`}
                  aria-label="Move image right"
                  onClick={() => void move(active, "down")}
                  disabled={busy}
                >
                  <ArrowRight size={14} aria-hidden="true" />
                </button>
              ) : null}
              <button
                type="button"
                className={`${ui.button} ${ui.buttonGhost} ${ui.buttonSmall}`}
                aria-label="Remove image"
                onClick={() => void remove(active)}
                disabled={busy}
              >
                <Trash2 size={14} aria-hidden="true" />
              </button>
            </>
          ) : null}
        </div>
      ) : null}
      {error ? (
        <p className={ui.error} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
