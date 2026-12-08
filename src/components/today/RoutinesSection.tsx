"use client";
import { Link } from "next-view-transitions";
import { Icon } from "@/components/Icon";
import { MomentSource } from "@/components/MomentPopup";
import { useLanguage } from "@/components/preferences/LanguageProvider";
import { CheckCircle, EmptyState } from "@/components/ui";
import { SectionCard } from "./SectionCard";
import { checkinItemKey } from "@/lib/checkinProgress";
import { useTodayContext } from "./TodayContext";

export function RoutinesSection() {
  const { t, time } = useLanguage();
  const { routines, completionByItem, pendingIds, toggleRoutine } = useTodayContext();

  return (
    <SectionCard
      area="routine"
      icon="routines"
      title={t("product.routinesToday")}
      link={{ href: "/routines", label: t("common.manage") }}
    >
      <div>
        {routines.length === 0 ? (
          <EmptyState
            icon="routines"
            action={
              <Link href="/routines" className="btn btn-primary">
                <Icon name="plus" size={18} weight="bold" />
                {t("routine.addSmall")}
              </Link>
            }
          >
            {t("product.noRoutines")}
          </EmptyState>
        ) : (
          <ul>
            {routines.map((routine) => {
              const completionKey = checkinItemKey("routine", routine.id);
              const completed = Boolean(completionByItem[completionKey]);
              return (
              <li
                className={`list-row ${completed ? "is-done" : ""}`}
                key={routine.id}
              >
                <MomentSource id={`routine-${routine.id}`}>
                  <button
                    className="check-control -ms-2"
                    aria-pressed={completed}
                    aria-label={t(
                      completed
                        ? "routine.reopenNamed"
                        : "routine.completeNamed",
                      { name: routine.title },
                    )}
                    disabled={pendingIds.includes(completionKey)}
                    onClick={() => toggleRoutine(routine)}
                  >
                    <CheckCircle checked={completed} />
                  </button>
                </MomentSource>
                <div className="min-w-0 flex-1">
                  <p className="row-title">{routine.title}</p>
                  <p className="row-detail">
                    {routine.frequency === "daily"
                      ? t("routine.everyDay")
                      : t("routine.weekly")}
                  </p>
                </div>
                <span className="data-text shrink-0 text-sm font-semibold text-muted">
                  {routine.preferred_time
                    ? time(routine.preferred_time)
                    : t("common.anytime")}
                </span>
              </li>
              );
            })}
          </ul>
        )}
      </div>
    </SectionCard>
  );
}
