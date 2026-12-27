"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowDown, ArrowUp, Archive } from "lucide-react";
import type {
  ResearchProduct,
  ResearchRequirement,
  ResearchSource,
  ResearchReview,
  ResearchProposal,
  ResearchAttentionItem,
  ResearchSpecEquivalence,
  ResearchSpecField,
  ResearchSpecification,
} from "./research-types";
import { AddRequirementForm } from "./AddRequirementForm";
import { apiRequest } from "./api";
import { InlineText } from "./InlineText";
import { QualificationControl } from "./QualificationControl";
import { AttentionWorkspace } from "./AttentionWorkspace";
import { ReviewWorkspace } from "./ReviewWorkspace";
import { SpecificationWorkspace } from "./SpecificationWorkspace";
import {
  MOSCOW_LABELS,
  MOSCOW_ORDER,
  PRODUCT_STATUS_LABELS,
  type Moscow,
} from "./labels";
import ui from "@/styles/ui.module.css";
import styles from "./research.module.css";

function RequirementRowGroup({
  requirement,
  products,
  canWrite,
  canQualify,
  canMoveUp,
  canMoveDown,
}: {
  requirement: ResearchRequirement;
  products: ResearchProduct[];
  canWrite: boolean;
  canQualify: boolean;
  canMoveUp: boolean;
  canMoveDown: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function changeMoscow(moscow: Moscow) {
    setBusy(true);
    setError(null);
    try {
      await apiRequest(`/api/v1/requirements/${requirement.id}`, {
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

  async function move(direction: "up" | "down") {
    setBusy(true);
    setError(null);
    try {
      await apiRequest(`/api/v1/requirements/${requirement.id}/move`, {
        method: "POST",
        body: { direction },
      });
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not move the requirement.");
    } finally {
      setBusy(false);
    }
  }

  async function archive() {
    if (!window.confirm(`Archive “${requirement.text}”?`)) return;
    setBusy(true);
    setError(null);
    try {
      await apiRequest(`/api/v1/requirements/${requirement.id}`, { method: "DELETE" });
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not archive the requirement.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <tr>
      <th scope="row" className={styles.requirementCell}>
        <InlineText
          value={requirement.text}
          label="requirement"
          endpoint={`/api/v1/requirements/${requirement.id}`}
          field="text"
          editable={canWrite}
          className={styles.requirementText}
        />
        <InlineText
          value={requirement.expectedValue ?? ""}
          label="expected value"
          endpoint={`/api/v1/requirements/${requirement.id}`}
          field="expectedValue"
          editable={canWrite}
          allowEmpty
          emptyLabel="—"
          className={styles.expectedValue}
        />
        {canWrite ? (
          <div className={styles.controls}>
            <label className={ui.srOnly} htmlFor={`moscow-${requirement.id}`}>
              MoSCoW for {requirement.text}
            </label>
            <select
              id={`moscow-${requirement.id}`}
              className={`${ui.select} ${ui.selectSmall}`}
              value={requirement.moscow}
              disabled={busy}
              onChange={(event) => void changeMoscow(event.currentTarget.value as Moscow)}
            >
              {MOSCOW_ORDER.map((value) => (
                <option key={value} value={value}>
                  {MOSCOW_LABELS[value]}
                </option>
              ))}
            </select>
            <button
              type="button"
              className={`${ui.button} ${ui.buttonGhost} ${ui.buttonSmall}`}
              aria-label={`Move ${requirement.text} up`}
              disabled={busy || !canMoveUp}
              onClick={() => void move("up")}
            >
              <ArrowUp size={14} aria-hidden="true" />
            </button>
            <button
              type="button"
              className={`${ui.button} ${ui.buttonGhost} ${ui.buttonSmall}`}
              aria-label={`Move ${requirement.text} down`}
              disabled={busy || !canMoveDown}
              onClick={() => void move("down")}
            >
              <ArrowDown size={14} aria-hidden="true" />
            </button>
            <button
              type="button"
              className={`${ui.button} ${ui.buttonGhost} ${ui.buttonSmall}`}
              aria-label={`Archive ${requirement.text}`}
              disabled={busy}
              onClick={() => void archive()}
            >
              <Archive size={14} aria-hidden="true" />
            </button>
          </div>
        ) : null}
        {error ? (
          <p className={ui.error} role="alert">
            {error}
          </p>
        ) : null}
      </th>
      {products.map((product) => (
        <td key={product.id} className={styles.qualCell}>
          <QualificationControl
            requirement={requirement}
            product={product}
            qualification={requirement.qualifications.find((item) => item.productId === product.id)}
            canQualify={canQualify}
          />
        </td>
      ))}
    </tr>
  );
}

export function ResearchWorkspace({
  projectId,
  requirements,
  products,
  specifications,
  specFields,
  specEquivalences,
  reviews,
  proposals,
  attention,
  sources,
  timeZone,
  canWrite,
  canQualify,
  canContribute,
  canReview,
}: {
  projectId: string;
  requirements: ResearchRequirement[];
  products: ResearchProduct[];
  specifications: ResearchSpecification[];
  specFields: ResearchSpecField[];
  specEquivalences: ResearchSpecEquivalence[];
  reviews: ResearchReview[];
  proposals: ResearchProposal[];
  attention: ResearchAttentionItem[];
  sources: ResearchSource[];
  timeZone: string;
  canWrite: boolean;
  canQualify: boolean;
  canContribute: boolean;
  canReview: boolean;
}) {
  const [view, setView] = useState<
    "requirements" | "specifications" | "reviews" | "attention"
  >("requirements");

  return (
    <div className={ui.stack}>
      <div className={styles.tabs} role="tablist" aria-label="Research views">
        <button
          type="button"
          role="tab"
          aria-selected={view === "requirements"}
          className={view === "requirements" ? `${styles.tab} ${styles.tabActive}` : styles.tab}
          onClick={() => setView("requirements")}
        >
          Requirements
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === "specifications"}
          className={view === "specifications" ? `${styles.tab} ${styles.tabActive}` : styles.tab}
          onClick={() => setView("specifications")}
        >
          Specifications
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === "reviews"}
          className={view === "reviews" ? `${styles.tab} ${styles.tabActive}` : styles.tab}
          onClick={() => setView("reviews")}
        >
          Reviews
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === "attention"}
          className={view === "attention" ? `${styles.tab} ${styles.tabActive}` : styles.tab}
          onClick={() => setView("attention")}
        >
          Attention
        </button>
      </div>
      {view === "attention" ? (
        <AttentionWorkspace
          projectId={projectId}
          products={products}
          requirements={requirements}
          proposals={proposals}
          attention={attention}
          sources={sources}
          timeZone={timeZone}
          canReview={canReview}
        />
      ) : view === "reviews" ? (
        <ReviewWorkspace
          projectId={projectId}
          products={products}
          reviews={reviews}
          sources={sources}
          timeZone={timeZone}
          canContribute={canContribute}
        />
      ) : view === "specifications" ? (
        <SpecificationWorkspace
          projectId={projectId}
          products={products}
          specifications={specifications}
          specFields={specFields}
          specEquivalences={specEquivalences}
          sources={sources}
          canContribute={canContribute}
        />
      ) : requirements.length === 0 ? (
        <div className={ui.stack}>
          {canWrite ? <AddRequirementForm projectId={projectId} /> : null}
          <p className={ui.muted}>No requirements.</p>
        </div>
      ) : (
        <div className={ui.stack}>
          {canWrite ? <AddRequirementForm projectId={projectId} /> : null}
          {products.length === 0 ? <p className={ui.muted}>No products.</p> : null}
          <div className={styles.matrixWrap}>
        <table className={styles.matrix}>
          <thead>
            <tr>
              <th scope="col">Requirement</th>
              {products.map((product) => (
                <th key={product.id} scope="col">
                  <Link href={`/projects/${projectId}/products/${product.id}`} className={ui.link}>
                    {product.name}
                  </Link>
                  <div>
                    <span className={`${ui.badge} ${ui.badgeMuted}`}>
                      {PRODUCT_STATUS_LABELS[product.status]}
                    </span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          {MOSCOW_ORDER.map((moscow) => {
            const group = requirements.filter((requirement) => requirement.moscow === moscow);
            if (group.length === 0) return null;
            return (
              <tbody key={moscow}>
                <tr>
                  <th colSpan={products.length + 1} scope="colgroup" className={styles.groupRow}>
                    {MOSCOW_LABELS[moscow]} · {group.length}
                  </th>
                </tr>
                {group.map((requirement, index) => (
                  <RequirementRowGroup
                    key={requirement.id}
                    requirement={requirement}
                    products={products}
                    canWrite={canWrite}
                    canQualify={canQualify}
                    canMoveUp={index > 0}
                    canMoveDown={index < group.length - 1}
                  />
                ))}
              </tbody>
            );
          })}
        </table>
      </div>
        </div>
      )}
    </div>
  );
}
