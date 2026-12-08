import type { SVGProps } from "react";
import {
  ArrowRight,
  Barbell,
  Bell,
  BookOpen,
  CalendarBlank,
  CalendarCheck,
  CaretDown,
  CaretRight,
  CaretUp,
  ChartLineUp,
  ChatCircle,
  Check,
  CheckCircle,
  CircleHalf,
  Clock,
  ClockCounterClockwise,
  Copy,
  DotsThree,
  Drop,
  EnvelopeSimple,
  Eye,
  Fire,
  ForkKnife,
  GearSix,
  Lightning,
  ListChecks,
  Minus,
  Medal,
  Moon,
  Pause,
  PersonSimpleBike,
  PersonSimpleRun,
  PersonSimpleSwim,
  PersonSimpleTaiChi,
  PersonSimpleWalk,
  Heartbeat,
  SkipForward,
  ArrowCounterClockwise,
  PencilSimple,
  Pill,
  Play,
  Plus,
  Question,
  Repeat,
  Scales,
  ShoppingCart,
  SignOut,
  Sparkle,
  SpeakerHigh,
  SpeakerSlash,
  Star,
  Sun,
  SunHorizon,
  Target,
  Timer,
  Trash,
  Trophy,
  UserCircle,
  X,
} from "@phosphor-icons/react/dist/ssr";

/**
 * One icon family (Phosphor, MIT) for the whole app. Inactive states use the
 * regular weight; selected/active states use `weight="fill"`. Names describe
 * what the icon means in rootine, not what it draws.
 */
const icons = {
  today: SunHorizon,
  routines: Repeat,
  checkin: CheckCircle,
  history: ClockCounterClockwise,
  calendar: CalendarBlank,
  calendarCheck: CalendarCheck,
  plus: Plus,
  minus: Minus,
  up: CaretUp,
  down: CaretDown,
  chevron: CaretRight,
  arrow: ArrowRight,
  close: X,
  check: Check,
  copy: Copy,
  clock: Clock,
  trash: Trash,
  edit: PencilSimple,
  logout: SignOut,
  settings: GearSix,
  sun: Sun,
  moon: Moon,
  contrast: CircleHalf,
  spark: Sparkle,
  mail: EnvelopeSimple,
  eye: Eye,
  pause: Pause,
  play: Play,
  help: Question,
  health: Pill,
  sport: Barbell,
  food: ForkKnife,
  body: Scales,
  progress: ChartLineUp,
  tasks: ListChecks,
  timer: Timer,
  flame: Fire,
  trophy: Trophy,
  user: UserCircle,
  sound: SpeakerHigh,
  soundOff: SpeakerSlash,
  more: DotsThree,
  water: Drop,
  bell: Bell,
  bolt: Lightning,
  star: Star,
  target: Target,
  cart: ShoppingCart,
  book: BookOpen,
  chat: ChatCircle,
  run: PersonSimpleRun,
  walk: PersonSimpleWalk,
  bike: PersonSimpleBike,
  swim: PersonSimpleSwim,
  yoga: PersonSimpleTaiChi,
  cardio: Heartbeat,
  skip: SkipForward,
  undo: ArrowCounterClockwise,
  medal: Medal,
} as const;

export type IconName = keyof typeof icons | "rootine";
export type IconWeight = "regular" | "bold" | "fill" | "duotone";

// Icons that point along the reading direction. They are drawn for LTR and
// mirrored in RTL by the `.icon-directional` rule in foundations.css.
const directional = new Set<IconName>(["arrow", "chevron", "logout"]);

export function Icon({
  name,
  size = 20,
  weight = "regular",
  className,
  ...props
}: Omit<SVGProps<SVGSVGElement>, "ref"> & {
  name: IconName;
  size?: number;
  weight?: IconWeight;
}) {
  const classes = directional.has(name)
    ? className
      ? `icon-directional ${className}`
      : "icon-directional"
    : className;
  if (name === "rootine") {
    return <RootineGlyph size={size} className={classes} />;
  }
  const Glyph = icons[name];
  return (
    <Glyph
      size={size}
      weight={weight}
      aria-hidden="true"
      focusable="false"
      className={classes}
      {...(props as Record<string, unknown>)}
    />
  );
}

/** The rootine mark: a loop that almost closes, with a new leaf where it starts again. */
function RootineGlyph({ size, className }: { size: number; className?: string | undefined }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M19.5 13A7.5 7.5 0 1 1 12 5.5"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path d="M12 5.5c.4-2.6 2.6-4 5.6-3.6.4 3-1 5.2-3.6 5.6-.9.1-1.6-.2-2-.6-.3-.4-.1-1 0-1.4Z" fill="currentColor" />
      <circle cx="12" cy="12.5" r="2" fill="currentColor" />
    </svg>
  );
}

export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <span className={`brand-mark ${className}`} aria-hidden="true">
      <Icon name="rootine" size={22} />
    </span>
  );
}
