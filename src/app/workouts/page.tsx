import { cookies } from "next/headers";
import { pageMetadata } from "@/lib/server/pageMetadata";
import { getWeekStartsOn } from "@/lib/db/mealPlan";
import { isLanguage, languageCookieKey } from "@/lib/i18n";
import { defaultWeekStart } from "@/lib/nutrition/body";
import { WorkoutsClient } from "./WorkoutsClient";
import { loadWorkouts } from "@/lib/db/workouts";
import { requireServerUser } from "@/lib/supabase/requireUser";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return pageMetadata("nav.workouts");
}

type WorkoutData = Awaited<ReturnType<typeof loadWorkouts>>;

export default async function WorkoutsPage() {
  const { supabase, userId } = await requireServerUser();
  let data: WorkoutData = { plans: [], sessions: [], exercises: [], exercisesFailed: false };
  let initialLoadError = false;

  const saved = (await cookies()).get(languageCookieKey)?.value;
  const language = isLanguage(saved) ? saved : "en";
  let weekStartsOn = defaultWeekStart(language);

  const [workouts, weekStart] = await Promise.allSettled([
    loadWorkouts(userId, 100, supabase),
    getWeekStartsOn(userId, language, supabase),
  ]);
  if (workouts.status === "fulfilled") data = workouts.value;
  else initialLoadError = true;
  // The week strip falls back to the language default if the profile can't load.
  if (weekStart.status === "fulfilled") weekStartsOn = weekStart.value;

  return (
    <WorkoutsClient
      userId={userId}
      initialData={data}
      initialLoadError={initialLoadError}
      weekStartsOn={weekStartsOn}
    />
  );
}
