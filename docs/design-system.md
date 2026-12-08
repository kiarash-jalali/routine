# Rootine design system

The reference for every screen. Read it before changing UI. It replaces the 2025 sage/cream
look (Fraunces + DM Sans + DM Mono), which read as generic and had layout bugs (seven nav tabs
squeezed into a phone bar, washed-out contrast, one card style for everything).

## 1. Standards we build against

| Area | Standard | What it means here |
| --- | --- | --- |
| Accessibility | WCAG 2.2 AA | Text contrast ≥ 4.5:1 (≥ 3:1 for 18px+ bold and UI parts), focus always visible (2.4.7, 2.4.11), target size ≥ 24px with 44px as our floor (2.5.8), no info by colour alone, `prefers-reduced-motion` honoured. |
| Touch & layout | Apple HIG / Material 3 touch guidance | 44×44pt minimum hit area, thumb zone for primary actions (bottom half on phones), safe-area insets, one primary action per screen. |
| Navigation | HIG tab bars, Material navigation bar | 3–5 top-level destinations. More than five goes into a hub, never a sixth tab. Active tab = filled icon + label + colour, not colour alone. |
| Motion | Material 3 motion durations, HIG "purposeful motion" | 100–200ms for taps and toggles, 250–350ms for sheets and page changes, springs for things the finger moved. Motion answers an action; ambient motion stays slow and faint. |
| Feedback | Nielsen heuristic 1 (visibility of status) | Every action gets a response within 100ms: visual always, sound and haptic where the device allows and the user has not turned them off. |
| Copy | Plain-language guidelines (plainlanguage.gov) | Sentence case, active verbs, buttons say what happens, errors say what to do next. |
| i18n | W3C `dir` / logical properties | Only logical CSS (`inset-inline`, `margin-inline`, `padding-inline`); directional icons mirror in RTL; numbers stay LTR inside RTL text. |

## 2. Idea

**Colour tells you where you are.** The chrome is quiet ink-on-mist (or chalk-on-night). Each
life area owns one saturated hue, used on its icon, its progress and its rewards. A glance at the
colour of a card tells you whether it is a routine, a meal or a workout — the app becomes
directional without extra words.

| Area | Token | Light | Dark |
| --- | --- | --- | --- |
| Routines | `--c-routine` | `#6C4DF5` violet | `#A895FF` |
| Tasks | `--c-task` | `#1F74F0` blue | `#7DB2FF` |
| Food | `--c-food` | `#E7720C` tangerine | `#FFAA5C` |
| Train | `--c-train` | `#EE3A4E` flame | `#FF8592` |
| Body / weight | `--c-body` | `#0E9C8E` teal | `#4FD8C8` |
| Health | `--c-health` | `#D23C83` pink | `#FF8DC3` |
| Rewards / streak | `--c-gold` | `#E9A100` gold | `#FFCC4D` |

Base palette (light / dark):

| Role | Light | Dark |
| --- | --- | --- |
| `--background` mist / night | `#EEF0F4` | `#0C0E13` |
| `--surface` card | `#FFFFFF` | `#171A21` |
| `--surface-soft` inset | `#F4F5F8` | `#1F232C` |
| `--foreground` ink / chalk | `#14161B` | `#F2F3F6` |
| `--muted` | `#5D6270` (5.9:1 on white) | `#A4A9B6` (7.4:1 on surface) |
| `--primary` (actions) | ink `#14161B` | chalk `#F2F3F6` |

Primary buttons are ink pills; colour is reserved for meaning.

## 3. Type

- **Bricolage Grotesque** (variable, opsz + wdth) — titles, big numbers. Tight tracking, condensed
  width at large sizes. Gives the brand its voice.
- **Manrope** (variable) — body, labels, inputs, tabular numbers (`font-variant-numeric: tabular-nums`).
- **Vazirmatn** — every role in Persian.

Scale (px): 12 caption · 14 secondary · 16 body · 18 row title · 22 section · 30 page title on
phones / 40 desktop · 56–72 hero numbers. Line-height 1.45 body, 1.1 titles. No all-caps labels,
no monospace data labels, no eyebrow text above headings (the date on Today is real information,
so it stays).

## 4. Shape and depth

- Radii by hierarchy, not one value for everything: 28 sheets and hero cards, 22 cards, 16 rows and
  inputs, 999 pills and buttons.
- Cards are white on mist with a single 1px hairline and a soft two-layer shadow. Grouped lists
  (iOS "inset grouped") instead of a card per item.
- Glass only where content scrolls underneath: the tab dock and top bar.

## 5. Navigation

Five tabs: **Today · Routines · Train · Food · Progress**.

- Routines tab also covers medications (both are repeating schedules) via a sub-switch.
- Progress covers weight (`/body`), the calendar (`/history`) and the weekly review (`/review`).
- Check-in opens from Today. Settings, guide and feedback live behind the profile button.
- Phone: a floating pill dock above the home indicator, icons fill when active, a bubble slides
  under the active tab. Desktop: a slim left rail with the same five items.

## 6. Feedback ("juice")

`src/lib/feedback.ts` is the only place that makes sounds and haptics.

| Event | Visual | Sound | Haptic |
| --- | --- | --- | --- |
| Tap a button / tab | press scale 0.96 | — | light tick |
| Check an item | ring pop + check draw + particle burst in the area colour | rising two-note chime | double tick |
| Uncheck | ring shrink | soft falling note | single tick |
| Finish everything / save the day / finish a workout | full confetti burst + popup | three-note arpeggio | success pattern |
| Save / add | popup slides in | soft pop | tick |
| Validation error | field shakes once | low muted thud | buzz |

Sounds are synthesised with Web Audio (no files), quiet (peak gain ≤ 0.12), and can be switched off
in Settings → Sound & haptics. iOS has no Vibration API; there we use the iOS 18 switch-input
haptic. Everything respects `prefers-reduced-motion` (no particles, no shake).

## 7. Ambient background

A canvas of slow drifting motes in the area colours at 6–10% opacity behind every app screen.
It pauses when the tab is hidden, stops for reduced motion, caps at 30fps and ~40 particles, and
is also the surface celebration bursts are drawn on.

## 8. Voice

Short, direct, warm without cheerleading. Say what a thing does, not how it feels.
"Add a routine", "Log today's weight", "3 of 5 done". One-line hints for first-time users,
no paragraphs. Never "journey", "gently", "calm", "space to", "rhythm" as decoration.
