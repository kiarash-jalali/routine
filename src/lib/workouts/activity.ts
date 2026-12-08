import type { WorkoutSession } from "@/types/workout";

export type ActivityIcon = "sport" | "run" | "walk" | "bike" | "swim" | "yoga" | "cardio";

// Free-text activity names (English and Persian) mapped to one sport icon.
const matchers: ReadonlyArray<[ActivityIcon, RegExp]> = [
  ["bike", /bike|cycl|spin|دوچرخه/i],
  ["run", /run|jog|sprint|دویدن/i],
  ["walk", /walk|hike|step|پیاده|کوه/i],
  ["swim", /swim|pool|شنا/i],
  ["yoga", /yoga|pilates|stretch|mobility|یوگا|پیلاتس|کشش/i],
  ["cardio", /cardio|hiit|row|box|dance|aerobic|کاردیو|هوازی|رقص|تناوبی/i],
];

export function activityIcon(activity: string): ActivityIcon {
  for (const [icon, pattern] of matchers) if (pattern.test(activity)) return icon;
  return "sport";
}

/**
 * The week containing `day` (YYYY-MM-DD) as seven YYYY-MM-DD keys. `weekStartsOn`
 * uses getUTCDay numbering (0 = Sunday, 1 = Monday, 6 = Saturday), like body profiles.
 */
export function weekDays(day: string, weekStartsOn = 1): string[] {
  const [y, m, d] = day.split("-").map(Number) as [number, number, number];
  const base = new Date(Date.UTC(y, m - 1, d));
  const offset = (base.getUTCDay() - weekStartsOn + 7) % 7;
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(base);
    date.setUTCDate(base.getUTCDate() - offset + index);
    return date.toISOString().slice(0, 10);
  });
}

export type WeekSummary = {
  days: Array<{ day: string; done: boolean; planned: boolean }>;
  sessions: number;
  minutes: number;
};

/** Completed sessions and minutes in the week of `today`, plus which days had something planned. */
export function summariseWeek(
  sessions: readonly WorkoutSession[],
  today: string,
  weekStartsOn = 1,
): WeekSummary {
  const days = weekDays(today, weekStartsOn);
  const inWeek = sessions.filter((session) => days.includes(session.scheduled_day));
  const done = inWeek.filter((session) => session.completed_at);
  return {
    days: days.map((day) => ({
      day,
      done: done.some((session) => session.scheduled_day === day),
      planned: inWeek.some((session) => session.scheduled_day === day),
    })),
    sessions: done.length,
    minutes: done.reduce((sum, session) => sum + session.duration_minutes, 0),
  };
}

/** Whole minutes between two instants, at least 1. */
export function elapsedMinutes(startedAt: number, now: number) {
  return Math.max(1, Math.round((now - startedAt) / 60000));
}

export function formatClock(totalSeconds: number) {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  const mm = h ? String(m).padStart(2, "0") : String(m);
  return `${h ? `${h}:` : ""}${mm}:${String(s).padStart(2, "0")}`;
}
