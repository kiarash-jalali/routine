"use client";
import { useLanguage } from "@/components/preferences/LanguageProvider";
import { SubNav } from "@/components/ui";

/** Routines and medications share the Routines tab: both are repeating schedules. */
export function RoutinesTabs() {
  const { t } = useLanguage();
  return (
    <SubNav
      label={t("nav.routines")}
      items={[
        { href: "/routines", label: t("nav.routines"), icon: "routines" },
        { href: "/health", label: t("nav.health"), icon: "health" },
      ]}
    />
  );
}

/** Weight, the check-in calendar and the weekly review share the Progress tab. */
export function ProgressTabs() {
  const { t } = useLanguage();
  return (
    <SubNav
      label={t("nav.progress")}
      items={[
        { href: "/body", label: t("nav.body"), icon: "body" },
        { href: "/history", label: t("nav.history"), icon: "calendar" },
        { href: "/review", label: t("nav.reviewShort"), icon: "progress" },
      ]}
    />
  );
}
