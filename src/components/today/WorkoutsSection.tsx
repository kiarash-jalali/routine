"use client";
import { useLanguage } from "@/components/preferences/LanguageProvider";
import { CheckCircle } from "@/components/ui";
import { SectionCard } from "./SectionCard";
import { useTodayContext } from "./TodayContext";

export function WorkoutsSection() {
  const { t, time } = useLanguage();
  const { todayWorkouts, pendingIds, toggleWorkout } = useTodayContext();

  // Training lives on its own tab; Today only shows it when a session is due.
  if (todayWorkouts.length === 0) return null;

  return (
    <SectionCard
      area="train"
      icon="sport"
      title={t("dashboard.sportToday")}
      link={{ href: "/workouts", label: t("workout.open") }}
    >
      <div>
        {(
          <ul>
            {todayWorkouts.map((session) => {
              const pendingKey = `workout:${session.id}`;
              const completed = Boolean(session.completed_at);
              return (
                <li
                  key={session.id}
                  className={`list-row ${completed ? "is-done" : ""}`}
                >
                  <button
                    className="check-control -ms-2"
                    aria-pressed={completed}
                    aria-label={
                      completed
                        ? t("workout.undo")
                        : t("workout.complete")
                    }
                    disabled={pendingIds.includes(pendingKey)}
                    onClick={() => void toggleWorkout(session)}
                  >
                    <CheckCircle checked={completed} />
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className="row-title">
                      <bdi>{session.name}</bdi>
                    </p>
                    <p className="row-detail">
                      <bdi>{session.activity_type}</bdi>
                      {" · "}
                      {time(session.scheduled_time)}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </SectionCard>
  );
}
