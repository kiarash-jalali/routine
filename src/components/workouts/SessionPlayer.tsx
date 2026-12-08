"use client";

import { useCallback, useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { useLanguage } from "@/components/preferences/LanguageProvider";
import { Button, ProgressBar } from "@/components/ui";
import { feedback } from "@/lib/feedback";
import { elapsedMinutes, formatClock } from "@/lib/workouts/activity";
import type { PlanExercise, WorkoutSession } from "@/types/workout";
import { SetLogger } from "./SetLogger";

const startKey = (sessionId: string) => `rootine-workout-start:${sessionId}`;

function readStart(sessionId: string) {
  try {
    const saved = Number(sessionStorage.getItem(startKey(sessionId)));
    if (Number.isFinite(saved) && saved > 0) return saved;
  } catch {
    /* fall through */
  }
  const now = Date.now();
  try {
    sessionStorage.setItem(startKey(sessionId), String(now));
  } catch {
    /* timer still runs for this visit */
  }
  return now;
}

/**
 * A workout in progress: running clock, the session's exercises with set
 * logging, a rest timer after each set, and one big Finish button. The start
 * time survives closing the sheet, so stepping away does not reset the clock.
 */
export function SessionPlayer({
  userId,
  session,
  exercises,
  busy,
  onFinish,
}: {
  userId: string;
  session: WorkoutSession;
  exercises: PlanExercise[];
  busy: boolean;
  onFinish: (minutes: number) => Promise<boolean>;
}) {
  const { t, number } = useLanguage();
  const [startedAt] = useState(() => readStart(session.id));
  const [now, setNow] = useState(() => Date.now());
  const [rest, setRest] = useState<{ until: number; total: number } | null>(null);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [confirm, setConfirm] = useState(false);
  const elapsed = Math.floor((now - startedAt) / 1000);
  const suggested = elapsed >= 300 ? elapsedMinutes(startedAt, now) : session.duration_minutes;
  const [minutes, setMinutes] = useState(suggested);
  const restLeft = rest ? Math.min(rest.total, Math.ceil((rest.until - now) / 1000)) : 0;

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (rest && restLeft <= 0) {
      feedback("success");
      // The rest ended: the countdown has to disappear on the tick that hit zero.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setRest(null);
    }
  }, [rest, restLeft]);

  const onSetLogged = useCallback((restSeconds: number | null) => {
    if (restSeconds && restSeconds > 0) {
      setRest({ until: Date.now() + restSeconds * 1000, total: restSeconds });
    }
  }, []);
  const onProgress = useCallback((done: number, total: number) => setProgress({ done, total }), []);

  return (
    <div className="area-train mt-4">
      <div className="flex items-center gap-4 rounded-[22px] bg-[var(--area-soft)] px-4 py-3">
        <Icon name="timer" size={26} weight="fill" className="text-[var(--area)]" />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold text-[var(--area-ink)]">{t("workout.player.elapsed")}</p>
          <p className="stat-value text-[34px] leading-none" dir="ltr" aria-live="off">
            {formatClock(elapsed)}
          </p>
        </div>
        {progress.total > 0 && (
          <div className="w-28 text-end">
            <p className="text-xs font-bold text-[var(--area-ink)]">
              {t("workout.player.sets", { done: number(progress.done), total: number(progress.total) })}
            </p>
            <div className="mt-1.5">
              <ProgressBar value={progress.done} max={progress.total} />
            </div>
          </div>
        )}
      </div>

      <div className="mt-4">
        {exercises.length > 0 ? (
          <SetLogger
            userId={userId}
            session={session}
            exercises={exercises}
            onSetLogged={onSetLogged}
            onProgress={onProgress}
          />
        ) : (
          <div className="rounded-[22px] border border-border p-5">
            <p className="font-bold">{t("workout.player.freeTitle")}</p>
            {session.exercises ? (
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-muted">
                <bdi>{session.exercises}</bdi>
              </p>
            ) : (
              <p className="mt-1 text-sm text-muted">{t("workout.player.freeBody")}</p>
            )}
          </div>
        )}
      </div>

      {rest && restLeft > 0 && (
        <div
          className="sticky bottom-3 z-10 mt-4 flex items-center gap-4 rounded-[22px] bg-action px-4 py-3 text-on-action shadow-[var(--shadow-float)]"
          role="timer"
          aria-label={t("workout.player.rest")}
        >
          <svg width="48" height="48" viewBox="0 0 48 48" className="rest-ring -rotate-90" aria-hidden="true">
            <circle cx="24" cy="24" r="20" fill="none" stroke="currentColor" strokeOpacity="0.2" strokeWidth="5" />
            <circle
              cx="24"
              cy="24"
              r="20"
              fill="none"
              stroke="var(--c-train)"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 20}
              strokeDashoffset={2 * Math.PI * 20 * (1 - restLeft / rest.total)}
            />
          </svg>
          <div className="flex-1">
            <p className="text-xs font-bold opacity-70">{t("workout.player.rest")}</p>
            <p className="stat-value text-2xl leading-none" dir="ltr">{formatClock(restLeft)}</p>
          </div>
          <button
            type="button"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[color-mix(in_srgb,var(--on-action)_14%,transparent)] px-4 text-sm font-bold"
            onClick={() => setRest(null)}
          >
            <Icon name="skip" size={16} weight="fill" />
            {t("workout.player.skipRest")}
          </button>
        </div>
      )}

      <div className="form-actions-sticky mt-5">
        {confirm ? (
          <div className="rounded-[22px] border border-border bg-surface p-4">
            <p className="text-sm font-bold">{t("workout.player.howLong")}</p>
            <div className="mt-3 flex items-center gap-3">
              <div className="stepper">
                <button type="button" aria-label={t("workout.player.lessTime")} onClick={() => setMinutes((m) => Math.max(1, m - 5))}>
                  <Icon name="minus" size={16} weight="bold" />
                </button>
                <input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={1440}
                  value={minutes || ""}
                  aria-label={t("workout.duration")}
                  onChange={(event) => setMinutes(Math.round(Number(event.target.value)))}
                />
                <button type="button" aria-label={t("workout.player.moreTime")} onClick={() => setMinutes((m) => Math.min(1440, m + 5))}>
                  <Icon name="plus" size={16} weight="bold" />
                </button>
              </div>
              <span className="text-sm font-bold text-muted">{t("workout.player.min")}</span>
            </div>
            <Button
              className="mt-4 w-full"
              size="lg"
              variant="area"
              busy={busy}
              disabled={busy || !(Number.isInteger(minutes) && minutes >= 1 && minutes <= 1440)}
              onClick={async () => {
                if (!(await onFinish(minutes))) return;
                try {
                  sessionStorage.removeItem(startKey(session.id));
                } catch {
                  /* nothing to clear */
                }
              }}
            >
              <Icon name="trophy" size={20} weight="fill" />
              {t("workout.player.save")}
            </Button>
          </div>
        ) : (
          <Button
            className="w-full"
            size="lg"
            variant="area"
            onClick={() => {
              setMinutes(suggested);
              setConfirm(true);
            }}
          >
            <Icon name="check" size={20} weight="bold" />
            {t("workout.player.finish")}
          </Button>
        )}
      </div>
    </div>
  );
}
