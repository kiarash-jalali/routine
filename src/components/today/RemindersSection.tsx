"use client";
import { Link } from "next-view-transitions";
import { Icon } from "@/components/Icon";
import { useLanguage } from "@/components/preferences/LanguageProvider";
import { SectionCard } from "./SectionCard";
import { useTodayReminders } from "./useTodayReminders";

const areaByIcon: Record<string, string> = {
  tasks: "area-task",
  routines: "area-routine",
  health: "area-health",
  sport: "area-train",
  food: "area-food",
};

export function RemindersSection() {
  const { t } = useLanguage();
  const { todayReminders } = useTodayReminders();

  if (todayReminders.length === 0) return null;

  return (
    <SectionCard area="gold" icon="bell" title={t("dashboard.remindersToday")}>
      <div className="-mx-2">
        {(
          <div className="space-y-0.5">
            {todayReminders.map((reminder) => (
              <Link
                key={reminder.key}
                href={reminder.href}
                className={`flex min-h-14 items-center gap-3 rounded-2xl px-2 py-2 hover:bg-surface-soft ${areaByIcon[reminder.icon] ?? ""} ${reminder.completed ? "opacity-55" : ""}`}
              >
                <span className="icon-tile h-9 w-9 shrink-0 rounded-xl">
                  <Icon name={reminder.completed ? "check" : reminder.icon} size={17} weight="bold" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold">
                    {reminder.label}
                  </span>
                  <span className="block text-xs text-muted">
                    {reminder.category}
                  </span>
                </span>
                <span className="data-text text-sm font-semibold text-muted">
                  {reminder.displayTime}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </SectionCard>
  );
}
