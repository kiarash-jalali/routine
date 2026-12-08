"use client";
import type { ComponentType } from "react";
import { HealthSection } from "./HealthSection";
import { MealsSection } from "./MealsSection";
import { QuietRemindersCard } from "./QuietRemindersCard";
import { RemindersSection } from "./RemindersSection";
import { RoutinesSection } from "./RoutinesSection";
import { TasksSection } from "./TasksSection";
import { WeeklyReviewCard } from "./WeeklyReviewCard";
import { WeighInSection } from "./WeighInSection";
import { WorkoutsSection } from "./WorkoutsSection";

/**
 * Today section registry. Sections read their data from `useTodayContext()`,
 * so adding a section (for example "Weigh-in" or "Meals") is one entry here.
 */
export type TodaySection = { id: string; Component: ComponentType };

// Order follows the day: what repeats, what is one-off, then body, food and
// training. Sections with nothing due today render nothing.
export const mainSections: TodaySection[] = [
  { id: "weekly-review", Component: WeeklyReviewCard },
  { id: "routines", Component: RoutinesSection },
  { id: "tasks", Component: TasksSection },
  { id: "weigh-in", Component: WeighInSection },
  { id: "meals", Component: MealsSection },
  { id: "workouts", Component: WorkoutsSection },
  { id: "health", Component: HealthSection },
];

export const sideSections: TodaySection[] = [
  { id: "quiet-reminders", Component: QuietRemindersCard },
  { id: "reminders", Component: RemindersSection },
];
