"use client";
import { useLanguage } from "@/components/preferences/LanguageProvider";
import { CheckCircle } from "@/components/ui";
import { SectionCard } from "./SectionCard";
import { useTodayContext } from "./TodayContext";

export function HealthSection() {
  const { t, time } = useLanguage();
  const { todayMedication, pendingIds, toggleMedication } = useTodayContext();

  // Medications appear on Today only when one is due.
  if (todayMedication.length === 0) return null;

  return (
    <SectionCard
      area="health"
      icon="health"
      title={t("dashboard.healthToday")}
      link={{ href: "/health", label: t("common.manage") }}
    >
      <div>
        {(
          <ul>
            {todayMedication.map((reminder) => {
              const pendingKey = `medication:${reminder.id}`;
              const taken = Boolean(reminder.taken_at);
              return (
                <li
                  key={reminder.id}
                  className={`list-row ${taken ? "is-done" : ""}`}
                >
                  <button
                    className="check-control -ms-2"
                    aria-pressed={taken}
                    aria-label={
                      taken ? t("health.undo") : t("health.taken")
                    }
                    disabled={pendingIds.includes(pendingKey)}
                    onClick={() => void toggleMedication(reminder)}
                  >
                    <CheckCircle checked={taken} />
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className="row-title">
                      <bdi>{reminder.name}</bdi>
                    </p>
                    <p className="row-detail">
                      {reminder.dose ? (
                        <>
                          <bdi>{reminder.dose}</bdi>
                          {" · "}
                        </>
                      ) : null}
                      {time(reminder.scheduled_time)}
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
