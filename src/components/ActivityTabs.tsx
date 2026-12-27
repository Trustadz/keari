"use client";

import { useState } from "react";
import { ActivityTimeline } from "./ActivityTimeline";
import { CommentComposer } from "./CommentComposer";
import type { ActivityViewItem } from "./activity-types";
import ui from "@/styles/ui.module.css";
import styles from "./research.module.css";

export function ActivityTabs({
  projectId,
  productId,
  items,
  timeZone,
  currentUserId,
  canComment,
}: {
  projectId: string;
  productId?: string;
  items: ActivityViewItem[];
  timeZone: string;
  currentUserId: string;
  canComment: boolean;
}) {
  const [view, setView] = useState<"comments" | "history">("comments");
  const comments = items.filter((item) => item.kind === "comment");
  const history = items.filter((item) => item.kind === "event");

  return (
    <div className={ui.stack}>
      <div className={styles.tabs} role="tablist" aria-label="Activity views">
        <button
          type="button"
          role="tab"
          aria-selected={view === "comments"}
          className={view === "comments" ? `${styles.tab} ${styles.tabActive}` : styles.tab}
          onClick={() => setView("comments")}
        >
          Comments
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === "history"}
          className={view === "history" ? `${styles.tab} ${styles.tabActive}` : styles.tab}
          onClick={() => setView("history")}
        >
          History
        </button>
      </div>
      {view === "comments" ? (
        <>
          <CommentComposer
            projectId={projectId}
            productId={productId}
            canComment={canComment}
          />
          <ActivityTimeline
            items={comments}
            timeZone={timeZone}
            currentUserId={currentUserId}
            canComment={canComment}
            emptyLabel="No comments."
          />
        </>
      ) : (
        <ActivityTimeline
          items={history}
          timeZone={timeZone}
          currentUserId={currentUserId}
          canComment={false}
          emptyLabel="No history."
        />
      )}
    </div>
  );
}
