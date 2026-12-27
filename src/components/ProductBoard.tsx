"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { apiRequest } from "./api";
import { PRODUCT_STATUS_ORDER, type ProductStatus } from "./labels";
import type { ProductBoardItem } from "./project-types";
import board from "./board.module.css";
import styles from "./product-board.module.css";

function isStatus(value: string): value is ProductStatus {
  return (PRODUCT_STATUS_ORDER as string[]).includes(value);
}

function ProductCard({
  projectId,
  product,
  pending,
  canSelect,
}: {
  projectId: string;
  product: ProductBoardItem;
  pending: boolean;
  canSelect: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: product.id,
    disabled: !canSelect || pending,
  });
  const rejected = product.status === "rejected";

  return (
    <article
      ref={setNodeRef}
      className={`${board.card} ${styles.productCard} ${rejected ? styles.rejected : ""} ${
        isDragging ? board.cardDragging : ""
      }`}
      style={transform ? { transform: CSS.Translate.toString(transform) } : undefined}
      {...listeners}
      {...attributes}
    >
      <Link
        href={`/projects/${projectId}/products/${product.id}`}
        className={styles.productLink}
        aria-label={product.name}
        draggable={false}
      >
        {product.imageSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.imageSrc} alt="" className={styles.productImage} loading="lazy" />
        ) : (
          <span className={styles.productPlaceholder} aria-hidden="true">
            {product.name.slice(0, 1).toUpperCase()}
          </span>
        )}
        <span className={styles.productBody}>
          <span className={styles.productName}>{product.name}</span>
          {product.brand || product.model ? (
            <span className={styles.productMeta}>
              {[product.brand, product.model].filter(Boolean).join(" · ")}
            </span>
          ) : null}
          {product.targetLabel ? (
            <span className={styles.productTarget}>{product.targetLabel}</span>
          ) : null}
        </span>
      </Link>
    </article>
  );
}

function ProductColumn({
  projectId,
  status,
  label,
  products,
  pendingProductId,
  canSelect,
}: {
  projectId: string;
  status: ProductStatus;
  label: string;
  products: ProductBoardItem[];
  pendingProductId: string | null;
  canSelect: boolean;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  return (
    <section
      ref={setNodeRef}
      className={isOver ? `${board.column} ${board.columnOver}` : board.column}
      aria-label={`${label} column`}
    >
      <header className={board.columnHeader}>
        <h2 className={board.columnTitle}>{label}</h2>
        <span className={board.columnCount}>{products.length}</span>
      </header>
      <div className={board.columnBody}>
        {products.map((product) => (
          <ProductCard
            key={product.id}
            projectId={projectId}
            product={product}
            pending={pendingProductId === product.id}
            canSelect={canSelect}
          />
        ))}
      </div>
    </section>
  );
}

function DecisionColumn({
  projectId,
  selected,
  rejected,
  pendingProductId,
  canSelect,
}: {
  projectId: string;
  selected: ProductBoardItem[];
  rejected: ProductBoardItem[];
  pendingProductId: string | null;
  canSelect: boolean;
}) {
  const selectedDrop = useDroppable({ id: "selected" });
  const rejectedDrop = useDroppable({ id: "rejected" });
  const bothEmpty = selected.length === 0 && rejected.length === 0;

  function zone(
    drop: typeof selectedDrop,
    label: string,
    items: ProductBoardItem[],
  ) {
    return (
      <section
        ref={drop.setNodeRef}
        className={`${styles.decisionZone} ${drop.isOver ? styles.zoneOver : ""}`}
        aria-label={label}
      >
        <div className={styles.zoneHeader}>
          <h3>{label}</h3>
          <span className={board.columnCount}>{items.length}</span>
        </div>
        <div className={styles.zoneBody}>
          {items.map((product) => (
            <ProductCard
              key={product.id}
              projectId={projectId}
              product={product}
              pending={pendingProductId === product.id}
              canSelect={canSelect}
            />
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className={board.column} aria-label="Selected / Rejected column">
      <header className={board.columnHeader}>
        <h2 className={board.columnTitle}>Selected / Rejected</h2>
        <span className={board.columnCount}>{selected.length + rejected.length}</span>
      </header>
      <div className={bothEmpty ? `${styles.decisionBody} ${styles.bothEmpty}` : styles.decisionBody}>
        {zone(selectedDrop, "Selected", selected)}
        {zone(rejectedDrop, "Rejected", rejected)}
      </div>
    </section>
  );
}

export function ProductBoard({
  projectId,
  products,
  canSelect,
}: {
  projectId: string;
  products: ProductBoardItem[];
  canSelect: boolean;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pendingProductId, setPendingProductId] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor),
  );
  const grouped = new Map<ProductStatus, ProductBoardItem[]>(
    PRODUCT_STATUS_ORDER.map((status) => [status, []]),
  );
  for (const product of products) grouped.get(product.status)?.push(product);
  const singleColumns = [
    { status: "candidate" as const, label: "Inbox / Candidate" },
    { status: "research" as const, label: "Research" },
    { status: "shortlisted" as const, label: "Shortlist" },
  ];

  async function move(productId: string, status: ProductStatus) {
    const product = products.find((item) => item.id === productId);
    if (!product || product.status === status) return;
    setError(null);
    setPendingProductId(productId);
    try {
      await apiRequest(`/api/v1/projects/${projectId}/products/${productId}/status`, {
        method: "POST",
        body: { status },
      });
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not change the product status.");
    } finally {
      setPendingProductId(null);
    }
  }

  function onDragEnd(event: DragEndEvent) {
    setActiveId(null);
    const overId = event.over?.id;
    if (typeof overId !== "string" || !isStatus(overId)) return;
    const product = products.find((item) => item.id === event.active.id);
    if (!product || !canSelect) return;
    if (product.status === overId) return;
    void move(product.id, overId);
  }

  const active = activeId ? products.find((product) => product.id === activeId) : null;

  return (
    <div className={styles.boardWrap}>
      {error ? (
        <p className={board.error} role="alert">
          {error}
        </p>
      ) : null}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={(event: DragStartEvent) => setActiveId(String(event.active.id))}
        onDragEnd={onDragEnd}
        onDragCancel={() => setActiveId(null)}
      >
        <div className={board.board}>
          {singleColumns.map((column) => (
            <ProductColumn
              key={column.status}
              projectId={projectId}
              status={column.status}
              label={column.label}
              products={grouped.get(column.status) ?? []}
              pendingProductId={pendingProductId}
              canSelect={canSelect}
            />
          ))}
          <DecisionColumn
            projectId={projectId}
            selected={grouped.get("selected") ?? []}
            rejected={grouped.get("rejected") ?? []}
            pendingProductId={pendingProductId}
            canSelect={canSelect}
          />
        </div>
        <DragOverlay>
          {active ? <div className={board.dragPreview}>{active.name}</div> : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
