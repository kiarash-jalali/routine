"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Icon, type IconName } from "@/components/Icon";
import { useLanguage } from "@/components/preferences/LanguageProvider";
import { feedback, firedRecently } from "@/lib/feedback";

export type MomentTone = "success" | "warm" | "info";

export type MomentNotice = {
  id: string;
  title: string;
  detail?: string | undefined;
  icon?: IconName | undefined;
  tone?: MomentTone | undefined;
  sourceId?: string | undefined;
  durationMs?: number | undefined;
};

export function MomentSource({
  id,
  className = "inline-flex",
  children,
}: {
  id: string;
  className?: string;
  children: ReactNode;
}) {
  // Keep the real control completely outside popup layout animation. Matching
  // the source and popup with a shared layoutId made buttons, checkboxes and
  // list rows visibly travel toward the popup on desktop. The popup now has
  // its own independent entrance motion on every screen size.
  return (
    <span className={className} data-moment-source={id}>
      {children}
    </span>
  );
}

export function MomentPopup({
  notice,
  onDismiss,
}: {
  notice: MomentNotice | null;
  onDismiss: () => void;
}) {
  const reduced = useReducedMotion();
  const { t } = useLanguage();
  const [mounted, setMounted] = useState(false);
  const dismissRef = useRef(onDismiss);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setMounted(true);
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    dismissRef.current = onDismiss;
  }, [onDismiss]);

  // Each popup is also heard and felt: the day saved celebrates, a removal
  // sounds lower, a save pops. A check already chimed from its own circle.
  useEffect(() => {
    if (!notice) return;
    if (firedRecently(["check", "uncheck"])) return;
    const source = notice.sourceId
      ? document.querySelector(`[data-moment-source="${CSS.escape(notice.sourceId)}"]`)
      : null;
    if (notice.tone === "warm") feedback("celebrate", source);
    else if (notice.icon === "trash") feedback("remove");
    else feedback("save", source);
  }, [notice]);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(
      () => dismissRef.current(),
      notice.durationMs ?? 2600,
    );
    return () => window.clearTimeout(timeout);
  }, [notice]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence initial={false}>
      {notice && (
        <motion.div
          key={notice.id}
          className="moment-popup-wrap"
          initial={{ opacity: 0, y: reduced ? 0 : -28, scale: reduced ? 1 : 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: reduced ? 0 : -16, scale: reduced ? 1 : 0.96 }}
          transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 30 }}
          role="status"
          aria-live="polite"
        >
          <button
            type="button"
            className={`moment-popup moment-${notice.tone ?? "success"}`}
            onClick={onDismiss}
            aria-label={`${notice.title}${notice.detail ? ` ${notice.detail}` : ""}. ${t("common.dismiss")}`}
          >
            <span className="moment-popup-icon" aria-hidden="true">
              <Icon name={notice.icon ?? "spark"} size={20} weight="bold" />
            </span>
            <span className="min-w-0 flex-1 text-start">
              <strong className="moment-popup-title">{notice.title}</strong>
              {notice.detail && (
                <span className="moment-popup-detail">{notice.detail}</span>
              )}
            </span>
          </button>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
