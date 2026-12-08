"use client";

import { useSyncExternalStore } from "react";
import { Icon } from "@/components/Icon";
import { useLanguage } from "./LanguageProvider";
import {
  feedback,
  getFeedbackSettings,
  setFeedbackSettings,
  subscribeFeedbackSettings,
  type FeedbackSettings,
} from "@/lib/feedback";

const serverSnapshot: FeedbackSettings = { sound: true, haptics: true };

/** Sound and vibration switches. Stored on this device only. */
export function FeedbackPicker() {
  const { t } = useLanguage();
  const settings = useSyncExternalStore(
    subscribeFeedbackSettings,
    getFeedbackSettings,
    () => serverSnapshot,
  );

  function toggle(key: keyof FeedbackSettings) {
    const next = { ...settings, [key]: !settings[key] };
    setFeedbackSettings(next);
    // Let people hear and feel what they just turned on.
    if (next[key]) feedback("check");
  }

  const rows: Array<{ key: keyof FeedbackSettings; label: string; body?: string; icon: "sound" | "soundOff" | "bolt" }> = [
    { key: "sound", label: t("settings.sound"), icon: settings.sound ? "sound" : "soundOff" },
    { key: "haptics", label: t("settings.haptics"), body: t("settings.hapticsBody"), icon: "bolt" },
  ];

  return (
    <div className="grid gap-3 text-sm">
      <div>
        <span className="font-semibold">{t("settings.feedbackPrefs")}</span>
        <p className="mt-1 text-sm leading-6 text-muted">{t("settings.feedbackPrefsBody")}</p>
      </div>
      <ul className="grid gap-1">
        {rows.map((row) => (
          <li key={row.key} className="flex items-center gap-3">
            <Icon name={row.icon} size={20} className="text-muted" />
            <span className="min-w-0 flex-1">
              <span id={`feedback-${row.key}`} className="block font-semibold">
                {row.label}
              </span>
              {row.body && <span className="block text-xs text-muted">{row.body}</span>}
            </span>
            <button
              type="button"
              role="switch"
              className="switch"
              aria-checked={settings[row.key]}
              aria-labelledby={`feedback-${row.key}`}
              onClick={() => toggle(row.key)}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
