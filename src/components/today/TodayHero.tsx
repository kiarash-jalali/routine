"use client";
import { useEffect, useRef } from "react";
import { Link } from "next-view-transitions";
import { Icon } from "@/components/Icon";
import { AnimatedNumber } from "@/components/Motion";
import { useLanguage } from "@/components/preferences/LanguageProvider";
import { ProgressRing } from "@/components/ui";
import { checkinItemKey } from "@/lib/checkinProgress";
import { feedback } from "@/lib/feedback";
import { getLocalDateKey } from "@/lib/today";
import { useTodayContext } from "./TodayContext";
import { useTodayReminders } from "./useTodayReminders";

const celebratedKey = "rootine-day-celebrated";

/**
 * The top of Today: how much of the day is done (ring), the current streak,
 * what is up next and the way into the check-in. Replaces the old stats strip,
 * "Up next" card, week card and check-in card with one glanceable block.
 */
export function TodayHero() {
  const { t, number, locale, weekday } = useLanguage();
  const { routines, todayTasks, completionByItem, rhythm, checkedInToday, today, todayKey } =
    useTodayContext();
  const { nextReminder, todayReminders } = useTodayReminders();
  const ringRef = useRef<HTMLDivElement>(null);

  const routineDone = routines.filter((routine) =>
    Boolean(completionByItem[checkinItemKey("routine", routine.id)]),
  ).length;
  const openTodayTasks = todayTasks.filter((task) => !task.is_done).length;
  const total = routines.length + todayTasks.length;
  const done = routineDone + (todayTasks.length - openTodayTasks);
  const allDone = total > 0 && done === total;
  const streak = rhythm?.currentDays ?? 0;

  // Finishing everything is the biggest moment of the day: celebrate it once.
  const wasAllDone = useRef(allDone);
  useEffect(() => {
    if (allDone && !wasAllDone.current) {
      let already = false;
      try {
        already = sessionStorage.getItem(celebratedKey) === todayKey;
        sessionStorage.setItem(celebratedKey, todayKey);
      } catch {
        /* celebrate anyway */
      }
      if (!already) {
        wasAllDone.current = allDone;
        const timer = window.setTimeout(() => feedback("celebrate", ringRef.current), 350);
        return () => window.clearTimeout(timer);
      }
    }
    wasAllDone.current = allDone;
  }, [allDone, todayKey]);

  const weekDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - ((today.getDay() + 6) % 7) + index);
    return date;
  });

  return (
    <section className="hero-card area-routine mb-6" aria-label={t("dashboard.dayProgress")}>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-5">
        <div ref={ringRef}>
          <ProgressRing value={done} max={Math.max(total, 1)} size={132} stroke={13} label={t("dashboard.dayProgress")}>
            <div>
              <p className="stat-value text-[40px] leading-none" dir="ltr">
                <AnimatedNumber value={number(done)} />
                <span className="text-xl text-muted">/{number(total)}</span>
              </p>
              <p className="mt-1 text-xs font-bold text-muted">{t("dashboard.doneLabel")}</p>
            </div>
          </ProgressRing>
        </div>

        <div className="min-w-[200px] flex-1">
          <h2 className="display-title text-[26px]">
            {total === 0
              ? t("dashboard.heroEmpty")
              : allDone
                ? t("dashboard.heroAllDone")
                : t("dashboard.heroLeft", { count: number(total - done) })}
          </h2>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm font-semibold">
            <span className="area-gold inline-flex items-center gap-1.5 rounded-full bg-[var(--area-soft)] px-3 py-1.5 text-[var(--area-ink)]">
              <Icon name="flame" size={17} weight={streak > 0 ? "fill" : "regular"} />
              {streak === 0
                ? t("dashboard.streakNone")
                : streak === 1
                  ? t("dashboard.streakOne")
                  : t("dashboard.streakMany", { count: number(streak) })}
            </span>
            {openTodayTasks > 0 && (
              <span className="area-task inline-flex items-center gap-1.5 rounded-full bg-[var(--area-soft)] px-3 py-1.5 text-[var(--area-ink)]">
                <Icon name="tasks" size={17} weight="bold" />
                {openTodayTasks === 1
                  ? t("dashboard.openTaskOne")
                  : t("dashboard.openTasksShort", { count: number(openTodayTasks) })}
              </span>
            )}
          </div>
        </div>
      </div>

      {nextReminder ? (
        <Link
          href={nextReminder.href}
          className="mt-5 flex min-h-14 items-center gap-3 rounded-2xl bg-surface-soft px-3 py-2.5 hover:bg-[color-mix(in_srgb,var(--foreground)_6%,var(--surface-soft))]"
        >
          <span className="icon-tile h-9 w-9 rounded-xl">
            <Icon name={nextReminder.icon} size={19} weight="fill" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-bold text-muted">{t("dashboard.upNext")}</span>
            <span className="block truncate font-bold">{nextReminder.label}</span>
          </span>
          <span className="data-text shrink-0 text-sm font-bold">{nextReminder.displayTime}</span>
          <Icon name="chevron" size={16} className="text-muted" />
        </Link>
      ) : (
        todayReminders.length > 0 && (
          <p className="mt-5 rounded-2xl bg-surface-soft px-4 py-3 text-sm font-medium text-muted">
            {t("dashboard.timedDone")}
          </p>
        )
      )}

      <div className="mt-5 flex items-end gap-3">
        <ol className="week-strip flex-1" aria-label={t("product.week")}>
          {weekDays.map((date) => {
            const dateKey = getLocalDateKey(date);
            const isToday = dateKey === todayKey;
            const checked = rhythm?.recentCheckinDays.includes(dateKey) || (isToday && checkedInToday);
            return (
              <li
                key={dateKey}
                className={`week-day ${isToday ? "is-today" : ""}`}
                aria-label={`${new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric" }).format(date)}${isToday ? `, ${t("common.today")}` : ""}${checked ? `, ${t("dashboard.checkedIn")}` : ""}`}
              >
                <span>{weekday(date.getDay() === 0 ? 7 : date.getDay(), "narrow")}</span>
                <strong>{new Intl.DateTimeFormat(locale, { day: "numeric" }).format(date)}</strong>
                <span className={`week-dot ${checked ? "filled" : ""}`} aria-hidden="true" />
              </li>
            );
          })}
        </ol>
      </div>

      <Link
        href="/checkin"
        className={`btn btn-lg mt-5 w-full ${checkedInToday ? "btn-secondary" : "btn-primary moment-shine"}`}
      >
        <Icon name={checkedInToday ? "checkin" : "moon"} size={19} weight={checkedInToday ? "fill" : "regular"} />
        {checkedInToday ? t("dashboard.viewCheckin") : t("dashboard.checkinToday")}
      </Link>
    </section>
  );
}
