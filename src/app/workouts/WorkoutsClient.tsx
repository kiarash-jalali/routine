"use client";
import { useMemo, useState } from "react";
import { AnimatedList, AnimatedListItem } from "@/components/Motion";
import {
  Button,
  EmptyState,
  ErrorNotice,
  PageHeader,
  PageShell,
  Pill,
  SegmentedControl,
} from "@/components/ui";
import { Sheet } from "@/components/Sheet";
import { useLanguage } from "@/components/preferences/LanguageProvider";
import { WorkoutForm } from "@/components/workouts/WorkoutForm";
import { ExerciseEditor } from "@/components/workouts/ExerciseEditor";
import { SessionPlayer } from "@/components/workouts/SessionPlayer";
import { Icon } from "@/components/Icon";
import { feedback } from "@/lib/feedback";
import { activityIcon, summariseWeek } from "@/lib/workouts/activity";
import { useOwnedData } from "@/components/life/useOwnedData";
import {
  completeWorkout,
  loadWorkouts,
  logWorkout,
  saveWorkout,
  setWorkoutActive,
} from "@/lib/db/workouts";
import { savePlanExercises } from "@/lib/db/workoutExercises";
import { getDeviceTimeZone, localClock } from "@/lib/schedule";
import type { WorkoutPlan, WorkoutSession } from "@/types/workout";
type WorkoutData = Awaited<ReturnType<typeof loadWorkouts>>;

export function WorkoutsClient({
  userId,
  initialData,
  initialLoadError,
  weekStartsOn,
}: {
  userId: string;
  initialData: WorkoutData;
  initialLoadError: boolean;
  weekStartsOn: number;
}) {
  const { t, date, time, number, weekday } = useLanguage();
  const { data, error, busy, now, act, limit, more } = useOwnedData(
    loadWorkouts,
    userId,
    initialData,
    initialLoadError,
  );
  const [editor, setEditor] = useState<WorkoutPlan | "new" | "log" | null>(
    null,
  );
  const [exerciseEditor, setExerciseEditor] = useState<WorkoutPlan | null>(null);
  const allExercises = data?.exercises;
  // Active exercises, for the editor.
  const exercisesFor = (planId: string | null) =>
    planId
      ? (allExercises ?? []).filter(
          (exercise) => exercise.plan_id === planId && !exercise.archived_at,
        )
      : [];
  // Exercises a session can show: active ones plus those archived after it was
  // scheduled, so sets logged before an exercise was removed stay visible.
  const sessionExercises = (session: WorkoutSession | null) =>
    session?.workout_id
      ? (allExercises ?? []).filter(
          (exercise) =>
            exercise.plan_id === session.workout_id &&
            (!exercise.archived_at || Date.parse(exercise.archived_at) > Date.parse(session.scheduled_at)),
        )
      : [];
  const [playing, setPlaying] = useState<WorkoutSession | null>(null);
  const [lower, setLower] = useState<"plans" | "history">("plans");
  const todayKey = data?.sessions[0] ? localClock(now, data.sessions[0].timezone).day : localClock(now, getDeviceTimeZone()).day;
  const todaySessions =
    data?.sessions.filter((s) => s.scheduled_day === localClock(now, s.timezone).day) ?? [];
  const historyRows =
    data?.sessions.filter(
      (s) => s.completed_at || s.scheduled_day < localClock(now, s.timezone).day,
    ) ?? [];
  const week = summariseWeek(data?.sessions ?? [], todayKey, weekStartsOn);
  const playerExercises = useMemo(() => sessionExercises(playing), [playing, allExercises]); // eslint-disable-line react-hooks/exhaustive-deps

  async function finish(session: WorkoutSession, minutes: number) {
    const ok = await act(async () => {
      await completeWorkout(userId, session.id, true, minutes);
      setPlaying(null);
    });
    if (ok) feedback("celebrate");
    return ok;
  }

  return (
    <PageShell className="area-train">
      <PageHeader
        title={t("workout.title")}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button disabled={!data} onClick={() => setEditor("log")}>
              <Icon name="plus" size={17} weight="bold" />
              {t("workout.log")}
            </Button>
          </div>
        }
      />
      {error && <ErrorNotice>{t("common.error")}</ErrorNotice>}

      <section className="hero-card area-train mb-6" aria-label={t("workout.week.title")}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-muted">{t("workout.week.title")}</p>
            <p className="stat-value mt-1 text-[44px] leading-none">
              {number(week.sessions)}
              <span className="ms-2 text-lg font-bold text-muted">
                {week.sessions === 1 ? t("workout.week.session") : t("workout.week.sessions")}
              </span>
            </p>
          </div>
          <div className="text-end">
            <p className="stat-value text-2xl leading-none">{number(week.minutes)}</p>
            <p className="mt-1 text-xs font-bold text-muted">{t("workout.week.minutes")}</p>
          </div>
        </div>
        <ol className="mt-5 grid grid-cols-7 gap-1.5">
          {week.days.map((day) => {
            const isToday = day.day === todayKey;
            return (
              <li
                key={day.day}
                className="flex flex-col items-center gap-1.5"
                aria-label={`${date(day.day, { weekday: "long" })}${day.done ? `, ${t("workout.completed")}` : day.planned ? `, ${t(day.day < todayKey ? "workout.missed" : "workout.upcoming")}` : ""}`}
              >
                <span
                  className={`grid h-10 w-10 place-items-center rounded-full ${
                    day.done
                      ? "bg-[var(--area)] text-white"
                      : day.planned
                        ? "border-2 border-dashed border-[color-mix(in_srgb,var(--area)_55%,transparent)] text-[var(--area)]"
                        : "bg-surface-soft text-muted"
                  }`}
                  aria-hidden="true"
                >
                  {day.done ? <Icon name="flame" size={20} weight="fill" /> : null}
                </span>
                <span className={`text-xs font-bold ${isToday ? "text-foreground" : "text-muted"}`} aria-hidden="true">
                  {date(day.day, { weekday: "narrow" })}
                </span>
              </li>
            );
          })}
        </ol>
      </section>

      <h2 className="section-title mb-3">{t("common.today")}</h2>
      {todaySessions.length === 0 ? (
        <div className="card area-train mb-8 flex flex-wrap items-center gap-4">
          <span className="icon-tile h-12 w-12 rounded-2xl" aria-hidden="true">
            <Icon name="yoga" size={26} weight="duotone" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-extrabold">{t("workout.restDay")}</p>
            <p className="text-sm text-muted">{t("workout.restDayBody")}</p>
          </div>
        </div>
      ) : (
        <AnimatedList className="mb-8 grid gap-3 md:grid-cols-2">
          {todaySessions.map((session) => {
            const done = Boolean(session.completed_at);
            const missed = !done && new Date(session.scheduled_at) <= now;
            const count = sessionExercises(session).length;
            return (
              <AnimatedListItem key={session.id}>
                <div className={`card area-train h-full ${done ? "card-accent" : ""}`}>
                  <div className="flex items-start gap-3">
                    <span className="icon-tile h-12 w-12 rounded-2xl" aria-hidden="true">
                      <Icon name={activityIcon(session.activity_type)} size={26} weight="fill" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-lg font-extrabold leading-tight">
                        <bdi>{session.name}</bdi>
                      </h3>
                      <p className="mt-1 text-sm font-semibold text-muted">
                        {time(session.scheduled_time)} · {t("workout.minutes", { count: number(session.duration_minutes) })}
                        {count > 0 && <> · {t("workout.exerciseCount", { count: number(count) })}</>}
                      </p>
                    </div>
                    <Pill>
                      {t(done ? "workout.completed" : missed ? "workout.missed" : "workout.upcoming")}
                    </Pill>
                  </div>
                  <div className="mt-4 flex gap-2">
                    {done ? (
                      <>
                        <p className="flex flex-1 items-center gap-2 text-sm font-bold text-[var(--area-ink)]">
                          <Icon name="trophy" size={18} weight="fill" />
                          {t("workout.doneToday")}
                        </p>
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={busy}
                          aria-label={`${t("workout.undo")}: ${session.name}`}
                          onClick={() =>
                            void act(() => completeWorkout(userId, session.id, false, session.duration_minutes))
                          }
                        >
                          <Icon name="undo" size={16} />
                          {t("workout.undo")}
                        </Button>
                      </>
                    ) : (
                      <Button
                        className="flex-1"
                        size="lg"
                        variant="area"
                        disabled={busy}
                        aria-label={`${t("workout.start")}: ${session.name}`}
                        onClick={() => setPlaying(session)}
                      >
                        <Icon name="play" size={19} weight="fill" />
                        {t("workout.start")}
                      </Button>
                    )}
                  </div>
                </div>
              </AnimatedListItem>
            );
          })}
        </AnimatedList>
      )}

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl
          value={lower}
          onChange={setLower}
          label={t("workout.title")}
          options={[
            { value: "plans", label: t("workout.plans") },
            { value: "history", label: t("common.history") },
          ]}
        />
        {lower === "plans" && (
          <Button variant="primary" disabled={!data} onClick={() => setEditor("new")}>
            <Icon name="plus" size={17} weight="bold" />
            {t("workout.add")}
          </Button>
        )}
      </div>

      {lower === "plans" ? (
        <div className="grid gap-3 md:grid-cols-2">
          {data.plans.map((plan) => (
            <div key={plan.id} className={`card area-train ${plan.is_active ? "" : "opacity-70"}`}>
              <div className="flex items-start gap-3">
                <span className="icon-tile h-11 w-11 rounded-2xl" aria-hidden="true">
                  <Icon name={activityIcon(plan.activity_type)} size={23} weight="fill" />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-lg font-extrabold leading-tight">
                    <bdi>{plan.name}</bdi>
                  </h3>
                  <p className="mt-1 text-sm font-semibold text-muted">
                    <bdi>{plan.activity_type}</bdi> · {time(plan.preferred_time)} ·{" "}
                    {t("workout.minutes", { count: number(plan.duration_minutes) })}
                  </p>
                </div>
                {!plan.is_active && <Pill muted>{t("common.paused")}</Pill>}
              </div>
              <div className="mt-3 flex gap-1" aria-label={plan.days_of_week.map((day) => weekday(day)).join(", ")}>
                {[1, 2, 3, 4, 5, 6, 7].map((day) => (
                  <span
                    key={day}
                    aria-hidden="true"
                    className={`grid h-8 flex-1 place-items-center rounded-lg text-xs font-extrabold ${
                      plan.days_of_week.includes(day)
                        ? "bg-[var(--area-soft)] text-[var(--area-ink)]"
                        : "text-muted opacity-50"
                    }`}
                  >
                    {weekday(day, "narrow")}
                  </span>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap gap-1 border-t border-border pt-3">
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={busy}
                  aria-label={`${t("common.edit")}: ${plan.name}`}
                  onClick={() => setEditor(plan)}
                >
                  <Icon name="edit" size={16} />
                  {t("common.edit")}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={busy || data?.exercisesFailed}
                  aria-label={`${t("workout.structured.exercises")}: ${plan.name}`}
                  onClick={() => setExerciseEditor(plan)}
                >
                  <Icon name="sport" size={16} />
                  {t("workout.structured.exercises")}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={busy}
                  aria-label={`${t(plan.is_active ? "common.pause" : "common.resume")}: ${plan.name}`}
                  onClick={() => void act(() => setWorkoutActive(userId, plan.id, !plan.is_active))}
                >
                  <Icon name={plan.is_active ? "pause" : "play"} size={16} />
                  {t(plan.is_active ? "common.pause" : "common.resume")}
                </Button>
              </div>
            </div>
          ))}
          {!data.plans.length && (
            <EmptyState
              className="md:col-span-2"
              icon="sport"
              title={t("workout.emptyTitle")}
              action={
                <Button variant="primary" onClick={() => setEditor("new")}>
                  <Icon name="plus" size={17} weight="bold" />
                  {t("workout.add")}
                </Button>
              }
            >
              {t("workout.empty")}
            </EmptyState>
          )}
        </div>
      ) : (
        <>
          {historyRows.length > 0 ? (
            <ul className="group-list">
              {historyRows.map((session) => (
                <li key={session.id} className="area-train flex items-center gap-3 px-4 py-3">
                  <span className={`icon-tile h-10 w-10 rounded-xl ${session.completed_at ? "" : "opacity-50"}`} aria-hidden="true">
                    <Icon name={session.completed_at ? activityIcon(session.activity_type) : "close"} size={20} weight="fill" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold">
                      <bdi>{session.name}</bdi>
                    </p>
                    <p className="text-sm text-muted">
                      {date(session.scheduled_day, { weekday: "short", month: "short", day: "numeric" })} ·{" "}
                      {t("workout.minutes", { count: number(session.duration_minutes) })}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-muted">
                    {t(session.completed_at ? "workout.completed" : "workout.missed")}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon="calendar">{t("workout.historyEmpty")}</EmptyState>
          )}
          {data.sessions.length >= limit && (
            <Button className="mt-4" onClick={more}>
              {t("schedule.more")}
            </Button>
          )}
        </>
      )}
      <Sheet
        open={editor !== null}
        busy={busy}
        keyboardAssist
        onClose={() => setEditor(null)}
        title={t(
          editor === "log"
            ? "workout.log"
            : editor === "new"
              ? "workout.add"
              : "workout.edit",
        )}
        {...(typeof editor === "object" && editor !== null ? { description: t("schedule.updated") } : {})}
      >
        {error && <ErrorNotice>{t("common.error")}</ErrorNotice>}
        {editor && (
          <WorkoutForm
            key={typeof editor === "string" ? editor : editor.id}
            initial={typeof editor === "object" ? editor : undefined}
            busy={busy}
            onCancel={() => setEditor(null)}
            onLog={
              editor === "log"
                ? async (values) => {
                    await act(async () => {
                      await logWorkout(userId, values);
                      setEditor(null);
                    });
                  }
                : undefined
            }
            onSave={async (values) => {
              await act(async () => {
                await saveWorkout(
                  userId,
                  values,
                  typeof editor === "object" ? editor.id : undefined,
                );
                setEditor(null);
              });
            }}
          />
        )}
      </Sheet>
      <Sheet
        open={!!exerciseEditor}
        busy={busy}
        keyboardAssist
        onClose={() => setExerciseEditor(null)}
        title={t("workout.structured.editTitle")}
        description={t("workout.structured.editBody")}
      >
        {error && <ErrorNotice>{t("common.error")}</ErrorNotice>}
        {exerciseEditor && (
          <ExerciseEditor
            key={exerciseEditor.id}
            plan={exerciseEditor}
            exercises={exercisesFor(exerciseEditor.id)}
            busy={busy}
            onCancel={() => setExerciseEditor(null)}
            onSave={async (rows) => {
              await act(async () => {
                await savePlanExercises(exerciseEditor.id, rows);
                setExerciseEditor(null);
              });
            }}
          />
        )}
      </Sheet>
      <Sheet
        open={!!playing}
        busy={busy}
        onClose={() => setPlaying(null)}
        title={playing?.name ?? t("workout.start")}
      >
        {error && <ErrorNotice>{t("common.error")}</ErrorNotice>}
        {playing && (
          <SessionPlayer
            key={playing.id}
            userId={userId}
            session={playing}
            exercises={playerExercises}
            busy={busy}
            onFinish={(minutes) => finish(playing, minutes)}
          />
        )}
      </Sheet>
    </PageShell>
  );
}
