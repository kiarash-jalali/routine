"use client";

import type {
  ButtonHTMLAttributes,
  CSSProperties,
  HTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { useEffect, useRef } from "react";
import { Link } from "next-view-transitions";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Icon, type IconName } from "@/components/Icon";
import { AnimatedNumber } from "@/components/Motion";
import { useLanguage } from "@/components/preferences/LanguageProvider";
import { feedback } from "@/lib/feedback";

function joinClasses(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function PageShell({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <main id="main-content" className="page-shell">
      <div className={joinClasses("page-inner", className)}>{children}</div>
    </main>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="page-header">
      <div className="min-w-0">
        {eyebrow && <p className="page-eyebrow">{eyebrow}</p>}
        <h1 className="page-title">{title}</h1>
        {description && <div className="page-description">{description}</div>}
      </div>
      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      )}
    </header>
  );
}

const cardTones = {
  default: "bg-surface",
  soft: "bg-surface-soft",
  accent: "card-accent",
};
export function Card({
  className,
  tone = "default",
  ...props
}: HTMLAttributes<HTMLElement> & { tone?: keyof typeof cardTones }) {
  return (
    <section
      className={joinClasses("card", cardTones[tone], className)}
      {...props}
    />
  );
}

export function SectionHeading({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <h2 className="section-title text-foreground">{title}</h2>
        {description && (
          <p className="mt-1 text-sm leading-6 text-muted">{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "area";
type ButtonSize = "sm" | "md" | "lg";

const buttonSizes: Record<ButtonSize, string> = {
  sm: "btn-sm",
  md: "btn-md",
  lg: "btn-lg",
};

export function Button({
  variant = "secondary",
  size = "md",
  className,
  busy = false,
  disabled = false,
  children,
  type = "button",
  ...props
}: Omit<ButtonHTMLAttributes<HTMLButtonElement>, "size"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  busy?: boolean;
}) {
  const reduced = useReducedMotion();
  return (
    <button
      type={type}
      className={joinClasses(
        "btn",
        `btn-${variant}`,
        buttonSizes[size],
        className,
      )}
      {...props}
      aria-busy={busy || undefined}
      disabled={disabled || busy}
    >
      <AnimatePresence initial={false}>
        {busy && (
          <motion.span
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 15, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.2 }}
            className="flex shrink-0"
            aria-hidden="true"
          >
            <span className="spinner" />
          </motion.span>
        )}
      </AnimatePresence>
      {children}
    </button>
  );
}

type FieldSize = "sm" | "md";

const fieldSizes: Record<FieldSize, string> = {
  sm: "field-sm",
  md: "field-md",
};

type SharedFieldProps = {
  size?: FieldSize | undefined;
  invalid?: boolean | undefined;
  describedBy?: string | undefined;
};

export function Input({
  className,
  size = "md",
  invalid,
  describedBy,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  ...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, "size"> & SharedFieldProps) {
  return (
    <input
      className={joinClasses("field", fieldSizes[size], className)}
      aria-invalid={invalid ?? ariaInvalid}
      aria-describedby={describedBy ?? ariaDescribedBy}
      {...props}
    />
  );
}

export function Select({
  className,
  size = "md",
  invalid,
  describedBy,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  ...props
}: Omit<SelectHTMLAttributes<HTMLSelectElement>, "size"> & SharedFieldProps) {
  return (
    <select
      className={joinClasses("field", fieldSizes[size], className)}
      aria-invalid={invalid ?? ariaInvalid}
      aria-describedby={describedBy ?? ariaDescribedBy}
      {...props}
    />
  );
}

export function Textarea({
  className,
  size = "md",
  invalid,
  describedBy,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & SharedFieldProps) {
  return (
    <textarea
      className={joinClasses("field", fieldSizes[size], className)}
      aria-invalid={invalid ?? ariaInvalid}
      aria-describedby={describedBy ?? ariaDescribedBy}
      {...props}
    />
  );
}

export function ErrorNotice({
  children,
  className,
  role = "alert",
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      role={role}
      className={joinClasses(
        "notice rounded-2xl border border-danger-border bg-danger-soft px-4 py-3 text-sm leading-6 text-danger",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function EmptyState({
  children,
  title,
  action,
  icon,
  className,
  ...props
}: HTMLAttributes<HTMLDivElement> & {
  title?: string;
  action?: ReactNode;
  icon?: IconName;
}) {
  return (
    <div
      className={joinClasses(
        "flex flex-col items-center rounded-[22px] border border-dashed border-border-strong/70 px-6 py-8 text-center text-sm leading-6 text-muted",
        className,
      )}
      {...props}
    >
      {icon && (
        <span className="icon-tile mb-3 h-12 w-12 rounded-2xl" aria-hidden="true">
          <Icon name={icon} size={24} weight="duotone" />
        </span>
      )}
      {title && (
        <p className="mb-1 text-base font-bold text-foreground">{title}</p>
      )}
      <div className="max-w-[40ch]">{children}</div>
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}
export function Pill({
  children,
  muted = false,
}: {
  children: ReactNode;
  muted?: boolean;
}) {
  return (
    <span
      className={joinClasses(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold",
        muted
          ? "bg-surface-soft text-muted"
          : "bg-[color-mix(in_srgb,var(--area,var(--primary))_14%,var(--surface))] text-[color-mix(in_srgb,var(--area,var(--primary))_80%,var(--foreground))]",
      )}
    >
      {children}
    </span>
  );
}
export function Stat({
  value,
  label,
}: {
  value: number | string;
  label: string;
}) {
  return (
    <div className="min-w-0">
      <p className="stat-value text-3xl text-foreground">
        <AnimatedNumber value={value} />
      </p>
      <p className="mt-1 text-[13px] leading-5 text-muted">{label}</p>
    </div>
  );
}
export function ProgressBar({ value, max }: { value: number; max: number }) {
  const reduced = useReducedMotion();
  const { t } = useLanguage();
  const percent =
    max > 0 ? Math.max(0, Math.min(100, Math.round((value / max) * 100))) : 0;
  return (
    <div
      className="h-2 overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--area,var(--primary))_14%,transparent)]"
      role="progressbar"
      aria-label={t("common.completion")}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
    >
      <motion.div
        className="h-full rounded-full bg-[var(--area,var(--primary))]"
        initial={false}
        animate={{ width: `${percent}%` }}
        transition={{ duration: reduced ? 0 : 0.55, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  );
}
export function LoadingState({ label }: { label?: string }) {
  const { t } = useLanguage();
  const resolvedLabel = label ?? t("common.loading");
  return (
    <div role="status" className="space-y-6">
      <span className="sr-only">{resolvedLabel}</span>
      <div aria-hidden="true" className="space-y-5">
        <div className="skeleton h-4 w-36" />
        <div className="skeleton h-9 w-52" />
        <div className="skeleton mt-8 h-44 w-full" />
        <div className="skeleton h-28 w-full" />
      </div>
    </div>
  );
}
export function CheckCircle({ checked = false }: { checked?: boolean }) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const previous = useRef(checked);
  // The reward: a chime, a tick and a burst in the row's area colour when an
  // item becomes done; a softer note when it is reopened. Never on first paint.
  useEffect(() => {
    if (previous.current === checked) return;
    previous.current = checked;
    feedback(checked ? "check" : "uncheck", ref.current);
  }, [checked]);
  return (
    <motion.span
      ref={ref}
      initial={false}
      animate={{ scale: checked && !reduced ? [1, 0.8, 1.22, 1] : 1 }}
      transition={{ duration: reduced ? 0 : 0.42 }}
      className={joinClasses("check-circle", checked && "is-checked")}
      aria-hidden="true"
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <motion.path
          d="m5 12.5 4.5 4.5L19 7"
          initial={false}
          animate={{ pathLength: checked ? 1 : 0, opacity: checked ? 1 : 0 }}
          transition={{ duration: reduced ? 0 : 0.28, ease: "easeOut", delay: checked && !reduced ? 0.08 : 0 }}
        />
      </svg>
    </motion.span>
  );
}

/** A progress ring for one area. `value` and `max` are counts; the centre is free for a label. */
export function ProgressRing({
  value,
  max,
  size = 120,
  stroke = 12,
  children,
  label,
}: {
  value: number;
  max: number;
  size?: number;
  stroke?: number;
  children?: ReactNode;
  label: string;
}) {
  const reduced = useReducedMotion();
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const fraction = max > 0 ? Math.max(0, Math.min(1, value / max)) : 0;
  return (
    <div
      className="relative grid shrink-0 place-items-center"
      style={{ width: size, height: size }}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="color-mix(in srgb, var(--area, var(--primary)) 16%, transparent)"
          strokeWidth={stroke}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--area, var(--primary))"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={false}
          animate={{ strokeDashoffset: circumference * (1 - fraction) }}
          transition={{ duration: reduced ? 0 : 0.9, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
    </div>
  );
}

/** Pill links between screens that share one tab (Routines ↔ Medications, Weight ↔ Calendar ↔ Week). */
export function SubNav({
  label,
  items,
}: {
  label: string;
  items: ReadonlyArray<{ href: string; label: string; icon?: IconName }>;
}) {
  const pathname = usePathname();
  return (
    <nav aria-label={label} className="sub-nav">
      {items.map((item) => {
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined}>
            {item.icon && <Icon name={item.icon} size={17} weight={active ? "fill" : "regular"} />}
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
export function SegmentedControl<T extends string>({
  value,
  options,
  onChange,
  label,
  disabled,
}: {
  value: T;
  options: ReadonlyArray<{ value: T; label: string }>;
  onChange: (value: T) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <div
      className="segmented"
      role="group"
      aria-label={label}
      aria-disabled={disabled || undefined}
      style={
        {
          "--segment-count": options.length,
          "--segment-index": Math.max(
            0,
            options.findIndex((option) => option.value === value),
          ),
        } as CSSProperties
      }
    >
      <span className="segmented-indicator" aria-hidden="true" />
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          disabled={disabled}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
