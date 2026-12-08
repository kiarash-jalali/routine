"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { ErrorNotice, Pill } from "@/components/ui";
import { feedback } from "@/lib/feedback";
import { useLanguage } from "@/components/preferences/LanguageProvider";
import {
  deleteSetLog,
  previousSetLogs,
  listSetLogs,
  saveSetLog,
} from "@/lib/db/workoutExercises";
import { readyToProgress, targetRepsFor } from "@/lib/workouts/structured";
import type { PlanExercise, SetLog, WorkoutSession } from "@/types/workout";

type Draft = { reps: string; weight: string };
const key = (exerciseId: string, setNumber: number) => `${exerciseId}:${setNumber}`;

/**
 * Sets for one session, gym-app style: big steppers for reps and weight, one
 * round button per set. Logging a set reports the exercise's rest time so the
 * player can start the rest timer.
 */
export function SetLogger({
  userId,
  session,
  exercises,
  onSetLogged,
  onProgress,
}: {
  userId: string;
  session: WorkoutSession;
  exercises: PlanExercise[];
  onSetLogged?: ((restSeconds: number | null, origin: Element | null) => void) | undefined;
  onProgress?: ((done: number, total: number) => void) | undefined;
}) {
  const { t, number } = useLanguage();
  const [logged, setLogged] = useState<Map<string, SetLog>>(new Map());
  const [previous, setPrevious] = useState<SetLog[]>([]);
  const [drafts, setDrafts] = useState<Map<string, Draft>>(new Map());
  const [pending, setPending] = useState<Set<string>>(new Set());
  const [invalid, setInvalid] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [current, last] = await Promise.all([
          listSetLogs(userId, session.id),
          session.workout_id
            ? previousSetLogs(userId, session.workout_id, session.id)
            : Promise.resolve([]),
        ]);
        if (cancelled) return;
        setLogged(new Map(current.map((log) => [key(log.exercise_id, log.set_number), log])));
        setPrevious(last);
        // A reload (for example when the tab becomes visible again) must not
        // overwrite values the user is typing: only fill drafts that are missing.
        setDrafts((existing) => {
          const nextDrafts = new Map(existing);
          for (const exercise of exercises) {
            for (let set = 1; set <= exercise.target_sets; set += 1) {
              const id = key(exercise.id, set);
              if (nextDrafts.has(id)) continue;
              const source =
                current.find((log) => log.exercise_id === exercise.id && log.set_number === set) ??
                last.find((log) => log.exercise_id === exercise.id && log.set_number === set);
              nextDrafts.set(id, {
                reps: String(source?.reps ?? targetRepsFor(exercise.rep_scheme, set) ?? ""),
                weight: source?.weight_kg == null ? "" : String(source.weight_kg),
              });
            }
          }
          return nextDrafts;
        });
        setLoaded(true);
      } catch {
        if (!cancelled) setError(true);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [exercises, session.id, session.workout_id, userId]);

  function setDraft(id: string, patch: Partial<Draft>) {
    setDrafts((current) => {
      const next = new Map(current);
      next.set(id, { reps: "", weight: "", ...current.get(id), ...patch });
      return next;
    });
  }

  const totalSets = exercises.reduce((sum, exercise) => sum + exercise.target_sets, 0);
  const doneSets = exercises.reduce(
    (sum, exercise) =>
      sum +
      Array.from({ length: exercise.target_sets }, (_, index) => key(exercise.id, index + 1)).filter((id) =>
        logged.has(id),
      ).length,
    0,
  );
  useEffect(() => {
    onProgress?.(doneSets, totalSets);
  }, [doneSets, totalSets, onProgress]);

  function step(id: string, field: keyof Draft, delta: number, min: number, max: number) {
    const current = Number(drafts.get(id)?.[field] || 0);
    const next = Math.min(max, Math.max(min, Math.round((current + delta) * 10) / 10));
    setDraft(id, { [field]: String(next) });
    setInvalid(null);
  }

  async function toggle(exercise: PlanExercise, setNumber: number, origin: Element | null) {
    const id = key(exercise.id, setNumber);
    if (pending.has(id)) return;
    const draft = drafts.get(id);
    const repsText = draft?.reps.trim() ?? "";
    const weightText = draft?.weight.trim() ?? "";
    const reps = Number(repsText);
    // The database stores weight with one decimal; round so the screen matches.
    const weight = weightText ? Math.round(Number(weightText) * 10) / 10 : null;
    const existing = logged.get(id);
    if (
      !existing &&
      (repsText === "" ||
        !Number.isInteger(reps) ||
        reps < 0 ||
        reps > 200 ||
        (weight !== null && (!Number.isFinite(weight) || weight < 0 || weight > 500)))
    ) {
      setInvalid(id);
      return;
    }

    setInvalid(null);
    setPending((current) => new Set(current).add(id));
    setError(false);
    try {
      if (existing) {
        await deleteSetLog(userId, session.id, exercise.id, setNumber);
        feedback("uncheck", origin);
        setLogged((current) => {
          const next = new Map(current);
          next.delete(id);
          return next;
        });
      } else {
        await saveSetLog(userId, {
          session_id: session.id,
          exercise_id: exercise.id,
          set_number: setNumber,
          reps,
          weight_kg: weight,
        });
        setLogged((current) =>
          new Map(current).set(id, {
            id,
            session_id: session.id,
            exercise_id: exercise.id,
            user_id: userId,
            set_number: setNumber,
            reps,
            weight_kg: weight,
            band_level: null,
            rpe: null,
            completed_at: new Date().toISOString(),
          }),
        );
        feedback("success", origin);
        onSetLogged?.(exercise.rest_seconds, origin);
      }
    } catch {
      setError(true);
    } finally {
      setPending((current) => {
        const next = new Set(current);
        next.delete(id);
        return next;
      });
    }
  }

  if (error && !loaded) {
    return (
      <div className="mt-5">
        <ErrorNotice>{t("workout.structured.loadError")}</ErrorNotice>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error && <ErrorNotice>{t("common.error")}</ErrorNotice>}
      {exercises.map((exercise, exerciseIndex) => {
        const last = previous.filter((log) => log.exercise_id === exercise.id);
        const bodyweight = last.every((log) => log.weight_kg == null);
        const sets = Array.from({ length: exercise.target_sets }, (_, index) => index + 1);
        const finished = sets.filter((setNumber) => logged.has(key(exercise.id, setNumber))).length;
        const complete = finished === exercise.target_sets;
        return (
          <section
            key={exercise.id}
            className={`rounded-[22px] border p-4 transition-colors ${complete ? "border-[color-mix(in_srgb,var(--c-train)_40%,transparent)] bg-[color-mix(in_srgb,var(--c-train)_7%,var(--surface))]" : "border-border bg-surface"}`}
          >
            <div className="flex items-start gap-3">
              <span
                className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl text-sm font-extrabold ${complete ? "bg-[var(--c-train)] text-white" : "bg-surface-soft text-muted"}`}
                aria-hidden="true"
              >
                {complete ? <Icon name="check" size={18} weight="bold" /> : number(exerciseIndex + 1)}
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="text-[17px] font-extrabold leading-tight">
                  <bdi>{exercise.name}</bdi>
                </h3>
                <p className="mt-0.5 text-sm font-semibold text-muted">
                  <span dir="ltr">{exercise.rep_scheme}</span>
                  {" · "}
                  {t("workout.structured.setsDone", { done: number(finished), total: number(exercise.target_sets) })}
                </p>
              </div>
              {readyToProgress(exercise.rep_scheme, last) && (
                <Pill>
                  <Icon name="bolt" size={14} weight="fill" />
                  {t(
                    bodyweight
                      ? "workout.structured.progressBodyweight"
                      : "workout.structured.progress",
                  )}
                </Pill>
              )}
            </div>
            <ul className="mt-3 space-y-2">
              {sets.map((setNumber) => {
                const id = key(exercise.id, setNumber);
                const done = logged.has(id);
                const draft = drafts.get(id) ?? { reps: "", weight: "" };
                const labelValues = { number: number(setNumber), name: exercise.name };
                const isInvalid = invalid === id;
                return (
                  <li key={id} className={`flex flex-wrap items-center gap-x-3 gap-y-2 ${done ? "opacity-70" : ""}`}>
                    <span className="w-6 shrink-0 text-center text-sm font-extrabold text-muted" aria-hidden="true">
                      {number(setNumber)}
                    </span>
                    <div className="flex flex-1 flex-wrap items-center gap-2">
                      <div className="stepper" aria-invalid={isInvalid || undefined}>
                        <button
                          type="button"
                          disabled={done}
                          aria-label={t("workout.structured.fewerReps")}
                          onClick={() => step(id, "reps", -1, 0, 200)}
                        >
                          <Icon name="minus" size={16} weight="bold" />
                        </button>
                        <input
                          type="number"
                          inputMode="numeric"
                          min={0}
                          max={200}
                          value={draft.reps}
                          disabled={done}
                          aria-label={t("workout.structured.repsFor", labelValues)}
                          onChange={(event) => setDraft(id, { reps: event.target.value })}
                        />
                        <button
                          type="button"
                          disabled={done}
                          aria-label={t("workout.structured.moreReps")}
                          onClick={() => step(id, "reps", 1, 0, 200)}
                        >
                          <Icon name="plus" size={16} weight="bold" />
                        </button>
                      </div>
                      <span className="text-xs font-bold text-muted">{t("workout.structured.reps")}</span>
                      <div className="stepper" aria-invalid={isInvalid || undefined}>
                        <button
                          type="button"
                          disabled={done}
                          aria-label={t("workout.structured.lessWeight")}
                          onClick={() => step(id, "weight", -2.5, 0, 500)}
                        >
                          <Icon name="minus" size={16} weight="bold" />
                        </button>
                        <input
                          type="number"
                          inputMode="decimal"
                          min={0}
                          max={500}
                          step={0.5}
                          value={draft.weight}
                          placeholder="—"
                          disabled={done}
                          aria-label={t("workout.structured.weightFor", labelValues)}
                          onChange={(event) => setDraft(id, { weight: event.target.value })}
                        />
                        <button
                          type="button"
                          disabled={done}
                          aria-label={t("workout.structured.moreWeight")}
                          onClick={() => step(id, "weight", 2.5, 0, 500)}
                        >
                          <Icon name="plus" size={16} weight="bold" />
                        </button>
                      </div>
                      <span className="text-xs font-bold text-muted">{t("workout.structured.kg")}</span>
                    </div>
                    <button
                      type="button"
                      className="set-check"
                      aria-pressed={done}
                      aria-label={t(
                        done ? "workout.structured.undoSet" : "workout.structured.logSet",
                        labelValues,
                      )}
                      disabled={!loaded || pending.has(id)}
                      onClick={(event) => void toggle(exercise, setNumber, event.currentTarget)}
                    >
                      {pending.has(id) ? <span className="spinner" /> : <Icon name="check" size={24} weight="bold" />}
                    </button>
                    {isInvalid && (
                      <p role="alert" className="basis-full ps-9 text-sm font-semibold text-danger">
                        {t("workout.structured.invalidSet")}
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
