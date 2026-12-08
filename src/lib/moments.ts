import type { Language } from "@/lib/i18n";

export type MomentCopyKey =
  | "task_added"
  | "task_completed"
  | "task_reopened"
  | "task_deleted"
  | "routine_added"
  | "routine_updated"
  | "routine_paused"
  | "routine_resumed"
  | "routine_deleted"
  | "checkin_task_completed"
  | "checkin_routine_completed"
  | "day_saved"
  | "feedback_sent"
  | "profile_saved"
  | "email_saved"
  | "password_saved"
  | "reminder_enabled"
  | "reminder_saved"
  | "reminder_disabled";

type MomentLine = {
  title: string;
  detail?: string;
};

// Event copy lives behind stable keys instead of being baked into animation
// components. When localization arrives, these keys can map to per-locale files
// without changing the event logic or popup UI.
const englishMoments: Record<MomentCopyKey, readonly MomentLine[]> = {
  task_added: [
    { title: "Task added" },
    { title: "On the list", detail: "Out of your head, onto the list." },
  ],
  task_completed: [
    { title: "Done" },
    { title: "Checked off" },
    { title: "One down" },
  ],
  task_reopened: [{ title: "Reopened" }],
  task_deleted: [{ title: "Task deleted" }],
  routine_added: [
    { title: "Routine added", detail: "It's on Today from now on." },
  ],
  routine_updated: [{ title: "Routine saved" }],
  routine_paused: [{ title: "Routine paused", detail: "Resume it whenever you like." }],
  routine_resumed: [{ title: "Routine back on" }],
  routine_deleted: [{ title: "Routine deleted" }],
  checkin_task_completed: [{ title: "Task done" }, { title: "One down" }],
  checkin_routine_completed: [{ title: "Routine done" }, { title: "Another rep" }],
  day_saved: [
    { title: "Day saved", detail: "Streak kept. See you tomorrow." },
    { title: "Day saved", detail: "That's another day on the calendar." },
  ],
  feedback_sent: [{ title: "Feedback sent", detail: "Thanks. Every note gets read." }],
  profile_saved: [{ title: "Profile saved" }],
  email_saved: [{ title: "Email updated" }],
  password_saved: [{ title: "Password updated" }],
  reminder_enabled: [{ title: "Reminders on" }],
  reminder_saved: [{ title: "Reminder time saved" }],
  reminder_disabled: [{ title: "Reminders off" }],
};

const persianMoments: Record<MomentCopyKey, readonly MomentLine[]> = {
  task_added: [{ title: "کار اضافه شد" }],
  task_completed: [{ title: "انجام شد" }, { title: "یکی کمتر" }],
  task_reopened: [{ title: "دوباره باز شد" }],
  task_deleted: [{ title: "کار حذف شد" }],
  routine_added: [{ title: "روتین اضافه شد", detail: "از این به بعد در صفحه امروز است." }],
  routine_updated: [{ title: "روتین ذخیره شد" }],
  routine_paused: [{ title: "روتین متوقف شد", detail: "هر وقت خواستی ادامه‌اش بده." }],
  routine_resumed: [{ title: "روتین دوباره فعال شد" }],
  routine_deleted: [{ title: "روتین حذف شد" }],
  checkin_task_completed: [{ title: "کار انجام شد" }],
  checkin_routine_completed: [{ title: "روتین انجام شد" }],
  day_saved: [{ title: "روز ثبت شد", detail: "زنجیره حفظ شد. تا فردا." }],
  feedback_sent: [{ title: "بازخورد ارسال شد", detail: "ممنون. همه را می‌خوانیم." }],
  profile_saved: [{ title: "پروفایل ذخیره شد" }],
  email_saved: [{ title: "ایمیل به‌روز شد" }],
  password_saved: [{ title: "رمز عبور به‌روز شد" }],
  reminder_enabled: [{ title: "یادآورها روشن شد" }],
  reminder_saved: [{ title: "زمان یادآور ذخیره شد" }],
  reminder_disabled: [{ title: "یادآورها خاموش شد" }],
};

function currentMomentLanguage(): Language {
  return typeof document !== "undefined" && document.documentElement.lang === "fa"
    ? "fa"
    : "en";
}

export function getMomentCopy(
  key: MomentCopyKey,
  language: Language = currentMomentLanguage(),
): MomentLine {
  const options = language === "fa" ? persianMoments[key] : englishMoments[key];
  const fallback = options[0];
  if (!fallback) throw new Error(`moment_copy_missing:${key}`);
  return options[Math.floor(Math.random() * options.length)] ?? fallback;
}
