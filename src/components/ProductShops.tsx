"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { apiRequest } from "./api";
import { formatMoney, moneyToInput } from "@/shared/money";
import ui from "@/styles/ui.module.css";
import styles from "./product-page.module.css";

type ShopView = {
  id: string;
  name: string;
  url: string;
  price: { amountMinor: number; currency: string } | null;
};

export function ProductShops({
  projectId,
  productId,
  shops,
  canManage,
  defaultCurrency,
}: {
  projectId: string;
  productId: string;
  shops: ShopView[];
  canManage: boolean;
  defaultCurrency: string;
}) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [editing, setEditing] = useState<ShopView | null>(null);
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [price, setPrice] = useState("");
  const [currency, setCurrency] = useState(defaultCurrency);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function open(shop: ShopView | null) {
    setEditing(shop);
    setName(shop?.name ?? "");
    setUrl(shop?.url ?? "");
    setPrice(shop?.price ? moneyToInput(shop.price) : "");
    setCurrency(shop?.price?.currency ?? defaultCurrency);
    setError(null);
    dialogRef.current?.showModal();
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const endpoint = editing
        ? `/api/v1/projects/${projectId}/products/${productId}/shops/${editing.id}`
        : `/api/v1/projects/${projectId}/products/${productId}/shops`;
      await apiRequest(endpoint, {
        method: editing ? "PATCH" : "POST",
        body: { name, url, price: price || null, currency },
      });
      dialogRef.current?.close();
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save the shop.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(shop: ShopView) {
    if (!window.confirm(`Remove ${shop.name}?`)) return;
    setBusy(true);
    setError(null);
    try {
      await apiRequest(`/api/v1/projects/${projectId}/products/${productId}/shops/${shop.id}`, {
        method: "DELETE",
      });
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not remove the shop.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={ui.stack}>
      {shops.length === 0 ? <p className={ui.muted}>No shops.</p> : null}
      {shops.length > 0 ? (
        <ul className={styles.shopList} aria-label="Shops">
          {shops.map((shop) => (
            <li key={shop.id} className={styles.shop}>
              <div className={styles.shopMain}>
                <a
                  href={shop.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className={styles.shopName}
                >
                  {shop.name}
                </a>
                <span className={styles.shopPrice}>
                  {shop.price ? formatMoney(shop.price) : "—"}
                </span>
              </div>
              {canManage ? (
                <div className={styles.shopActions}>
                  <button
                    type="button"
                    className={`${ui.button} ${ui.buttonGhost} ${ui.buttonSmall}`}
                    aria-label={`Edit ${shop.name}`}
                    onClick={() => open(shop)}
                    disabled={busy}
                  >
                    <Pencil size={13} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className={`${ui.button} ${ui.buttonGhost} ${ui.buttonSmall}`}
                    aria-label={`Remove ${shop.name}`}
                    onClick={() => void remove(shop)}
                    disabled={busy}
                  >
                    <Trash2 size={13} aria-hidden="true" />
                  </button>
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
      {canManage ? (
        <button
          type="button"
          className={`${ui.button} ${ui.buttonSecondary} ${ui.buttonSmall}`}
          onClick={() => open(null)}
          disabled={busy}
        >
          <Plus size={14} aria-hidden="true" /> Add shop
        </button>
      ) : null}
      {error ? (
        <p className={ui.error} role="alert">
          {error}
        </p>
      ) : null}
      <dialog ref={dialogRef} className={ui.dialog} aria-labelledby="shop-dialog-title">
        <form className={ui.dialogBody} onSubmit={(event) => void save(event)}>
          <h2 id="shop-dialog-title" className={ui.dialogTitle}>
            {editing ? "Edit shop" : "Add shop"}
          </h2>
          <div className={ui.field}>
            <label className={ui.label} htmlFor="shop-name">
              Shop
            </label>
            <input
              id="shop-name"
              className={ui.input}
              value={name}
              onChange={(event) => setName(event.currentTarget.value)}
              required
            />
          </div>
          <div className={ui.field}>
            <label className={ui.label} htmlFor="shop-url">
              URL
            </label>
            <input
              id="shop-url"
              className={ui.input}
              type="url"
              value={url}
              onChange={(event) => setUrl(event.currentTarget.value)}
              required
            />
          </div>
          <div className={ui.fieldRow}>
            <div className={ui.field}>
              <label className={ui.label} htmlFor="shop-price">
                Price
              </label>
              <input
                id="shop-price"
                className={ui.input}
                inputMode="decimal"
                value={price}
                onChange={(event) => setPrice(event.currentTarget.value)}
              />
            </div>
            <div className={ui.field}>
              <label className={ui.label} htmlFor="shop-currency">
                Currency
              </label>
              <input
                id="shop-currency"
                className={ui.input}
                value={currency}
                onChange={(event) => setCurrency(event.currentTarget.value)}
              />
            </div>
          </div>
          {error ? (
            <p className={ui.error} role="alert">
              {error}
            </p>
          ) : null}
          <div className={ui.cluster}>
            <button type="submit" className={`${ui.button} ${ui.buttonPrimary}`} disabled={busy}>
              {busy ? "Saving…" : "Save"}
            </button>
            <button
              type="button"
              className={`${ui.button} ${ui.buttonSecondary}`}
              onClick={() => dialogRef.current?.close()}
              disabled={busy}
            >
              Cancel
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
