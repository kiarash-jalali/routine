"use client";
import type { ReactNode } from "react";
import { Link } from "next-view-transitions";
import { Icon, type IconName } from "@/components/Icon";

export type Area = "routine" | "task" | "food" | "train" | "body" | "health" | "gold";

/**
 * A Today section: the area's colour and icon, a title, and one link to the
 * full screen. The colour is how people tell sections apart at a glance.
 */
export function SectionCard({
  area,
  icon,
  title,
  description,
  link,
  action,
  children,
}: {
  area: Area;
  icon: IconName;
  title: string;
  description?: string | undefined;
  link?: { href: string; label: string } | undefined;
  action?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className={`card area-${area}`}>
      <div className="flex items-center gap-3">
        <span className="icon-tile h-9 w-9 rounded-xl" aria-hidden="true">
          <Icon name={icon} size={19} weight="fill" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="section-title">{title}</h2>
          {description && <p className="text-sm leading-5 text-muted">{description}</p>}
        </div>
        {action}
        {link && (
          <Link
            href={link.href}
            className="-me-2 inline-flex min-h-11 items-center gap-0.5 rounded-full px-3 text-sm font-bold text-[var(--area-ink)] hover:bg-[var(--area-soft)]"
          >
            {link.label}
            <Icon name="chevron" size={14} weight="bold" />
          </Link>
        )}
      </div>
      {children ? <div className="mt-4">{children}</div> : null}
    </section>
  );
}
