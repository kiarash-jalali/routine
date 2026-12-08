"use client";

import { useLinkStatus } from "next/link";
import { Link } from "next-view-transitions";
import { usePathname } from "next/navigation";
import { type CSSProperties } from "react";
import { BrandMark, Icon, type IconName } from "@/components/Icon";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useLanguage } from "@/components/preferences/LanguageProvider";
import type { TranslationKey } from "@/lib/i18n";

/**
 * Five destinations, no more (docs/design-system.md §5). Screens that are not a
 * tab belong to the tab in `match`, so the right tab stays lit.
 */
const navItems: ReadonlyArray<{
  href: string;
  label: TranslationKey;
  icon: IconName;
  area: string;
  match: readonly string[];
}> = [
  { href: "/dashboard", label: "nav.today", icon: "today", area: "area-gold", match: ["/dashboard", "/checkin"] },
  { href: "/routines", label: "nav.routines", icon: "routines", area: "area-routine", match: ["/routines", "/health"] },
  { href: "/workouts", label: "nav.workouts", icon: "sport", area: "area-train", match: ["/workouts"] },
  { href: "/food", label: "nav.food", icon: "food", area: "area-food", match: ["/food"] },
  { href: "/body", label: "nav.progress", icon: "progress", area: "area-body", match: ["/body", "/history", "/review"] },
];

function NavPending() {
  const { t } = useLanguage();
  const { pending } = useLinkStatus();
  return pending ? <span className="nav-pending" aria-label={t("common.loading")} /> : null;
}

export function AppNav() {
  const { t } = useLanguage();
  const pathname = usePathname();
  const isActive = (paths: readonly string[]) =>
    paths.some((path) => pathname === path || pathname.startsWith(`${path}/`));
  const activeIndex = navItems.findIndex((item) => isActive(item.match));

  return (
    <aside className="app-navigation">
      <Link href="/dashboard" className="brand-link" aria-label={t("nav.home")}>
        <BrandMark />
        <span>rootine</span>
      </Link>
      <nav
        aria-label={t("nav.main")}
        className="nav-tabs"
        style={{ "--nav-count": navItems.length, ...(activeIndex >= 0 ? { "--active-tab": activeIndex } : {}) } as CSSProperties}
      >
        {activeIndex >= 0 && <span className="nav-indicator" aria-hidden="true" />}
        {navItems.map((item) => {
          const active = isActive(item.match);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-tab ${item.area}`}
              aria-current={active ? "page" : undefined}
            >
              <Icon name={item.icon} size={24} weight={active ? "fill" : "regular"} />
              <span>{t(item.label)}</span>
              <NavPending />
            </Link>
          );
        })}
      </nav>
      <div className="nav-footer">
        {process.env.NODE_ENV !== "production" && (
          <Link
            href="/design-lab"
            className="logout-button hidden lg:flex"
            aria-current={pathname === "/design-lab" ? "page" : undefined}
            aria-label={t("nav.designLab")}
          >
            <Icon name="spark" size={20} />
            <span>{t("nav.designLab")}</span>
          </Link>
        )}
        <div className="hidden md:block">
          <ThemeToggle />
        </div>
        <Link href="/guide" className="logout-button" aria-current={pathname === "/guide" ? "page" : undefined} aria-label={t("nav.guide")}>
          <Icon name="help" size={22} weight={pathname === "/guide" ? "fill" : "regular"} />
          <span>{t("nav.guide")}</span>
        </Link>
        <Link
          href="/settings"
          className="logout-button"
          aria-current={pathname === "/settings" || pathname === "/feedback" ? "page" : undefined}
          aria-label={t("nav.settings")}
        >
          <Icon name="user" size={24} weight={pathname === "/settings" ? "fill" : "regular"} />
          <span>{t("nav.settings")}</span>
        </Link>
      </div>
    </aside>
  );
}
