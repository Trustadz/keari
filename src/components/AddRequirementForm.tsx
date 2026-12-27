"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { apiRequest } from "./api";
import { MOSCOW_LABELS, MOSCOW_ORDER, type Moscow } from "./labels";
import ui from "@/styles/ui.module.css";
import styles from "./research.module.css";

export function AddRequirementForm({ projectId }: { projectId: string }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [expectedValue, setExpectedValue] = useState("");
  const [moscow, setMoscow] = useState<Moscow>("must");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await apiRequest(`/api/v1/projects/${projectId}/requirements`, {
        method: "POST",
        body: { text, expectedValue: expectedValue || null, moscow },
      });
      setText("");
      setExpectedValue("");
      setMoscow("must");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not add the requirement.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className={styles.addForm} onSubmit={(event) => void submit(event)}>
      <div className={ui.field}>
        <label className={ui.label} htmlFor="requirement-text">
          Requirement
        </label>
        <input
          id="requirement-text"
          className={ui.input}
          value={text}
          onChange={(event) => setText(event.currentTarget.value)}
          required
        />
      </div>
      <div className={ui.field}>
        <label className={ui.label} htmlFor="requirement-expected">
          Expected value
        </label>
        <input
          id="requirement-expected"
          className={ui.input}
          value={expectedValue}
          onChange={(event) => setExpectedValue(event.currentTarget.value)}
        />
      </div>
      <div className={ui.field}>
        <label className={ui.label} htmlFor="requirement-moscow">
          MoSCoW
        </label>
        <select
          id="requirement-moscow"
          className={ui.select}
          value={moscow}
          onChange={(event) => setMoscow(event.currentTarget.value as Moscow)}
        >
          {MOSCOW_ORDER.map((value) => (
            <option key={value} value={value}>
              {MOSCOW_LABELS[value]}
            </option>
          ))}
        </select>
      </div>
      <button type="submit" className={`${ui.button} ${ui.buttonPrimary} ${styles.addButton}`} disabled={busy}>
        {busy ? "Adding…" : "Add requirement"}
      </button>
      {error ? (
        <p className={ui.error} role="alert">
          {error}
        </p>
      ) : null}
    </form>
  );
}
