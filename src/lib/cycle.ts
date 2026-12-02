/**
 * Menstrual cycle estimates from the period days the user marks in the calendar.
 *
 * A period starts on a marked day whose previous day isn't marked. Cycle length is the average
 * gap between recent starts (28 days until there are two), and period length the average run of
 * marked days (5 until there is one). Ovulation is placed 14 days before the next period, the
 * usual length of the luteal phase. These are estimates for spotting patterns, not medical advice.
 */
import type { ColorName } from '@/constants/theme';

export type Phase = 'menstrual' | 'follicular' | 'ovulation' | 'luteal';

/** Phases in cycle order, with their label and calendar color. */
export const PHASES: { key: Phase; label: string; color: ColorName }[] = [
  { key: 'menstrual', label: 'Menstrual', color: 'phaseMenstrual' },
  { key: 'follicular', label: 'Folicular', color: 'phaseFollicular' },
  { key: 'ovulation', label: 'Ovulación', color: 'phaseOvulation' },
  { key: 'luteal', label: 'Lútea', color: 'phaseLuteal' },
];

export const phaseLabel = (phase: Phase) => PHASES.find((p) => p.key === phase)!.label;
export const phaseColor = (phase: Phase) => PHASES.find((p) => p.key === phase)!.color;

/** Symptoms offered as chips in the calendar. */
export const SYMPTOMS = [
  'Cólicos',
  'Hinchazón',
  'Cansancio',
  'Dolor de cabeza',
  'Dolor lumbar',
  'Pecho sensible',
  'Antojos',
  'Ánimo bajo',
  'Irritable',
  'Dormí mal',
  'Acné',
];

const DEFAULT_CYCLE_LENGTH = 28;
const DEFAULT_PERIOD_LENGTH = 5;
/** Days from ovulation to the next period. */
const LUTEAL_DAYS = 14;
/** How many recent cycles the averages use, so they follow changes over time. */
const RECENT_CYCLES = 6;
/** Gaps outside this range are treated as a missed or extra mark, not a real cycle. */
const PLAUSIBLE_CYCLE = { min: 15, max: 60 };
/** How many cycles ahead the calendar predicts. */
const CYCLES_AHEAD = 3;
/** An open cycle this many days past its expected length is left without a phase: data is missing. */
const LATE_TOLERANCE = 10;

// ── Dates as local YYYY-MM-DD strings (the `date` column format) ──

/** Local calendar date of a Date, as YYYY-MM-DD. */
export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Whole days from `from` to `to` (negative when `to` is earlier). Uses UTC so DST can't skew it. */
export function daysBetween(from: string, to: string): number {
  const utc = (iso: string) => {
    const [y, m, d] = iso.split('-').map(Number);
    return Date.UTC(y, m - 1, d);
  };
  return Math.round((utc(to) - utc(from)) / 86_400_000);
}

/** The date `days` after `iso` (before, when negative). */
export function addDays(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  return toISODate(new Date(y, m - 1, d + days));
}

const average = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;

// ── Model ──

export type CycleModel = {
  /** First day of each recorded period, oldest first. */
  starts: string[];
  periodDays: Set<string>;
  cycleLength: number;
  periodLength: number;
  today: string;
};

/** Builds the estimates from every marked period day. */
export function buildCycleModel(periodDates: string[], today: string): CycleModel {
  const periodDays = new Set(periodDates);
  const sorted = [...periodDays].sort();
  const starts = sorted.filter((date) => !periodDays.has(addDays(date, -1)));

  const gaps = starts
    .slice(1)
    .map((start, i) => daysBetween(starts[i], start))
    .filter((gap) => gap >= PLAUSIBLE_CYCLE.min && gap <= PLAUSIBLE_CYCLE.max)
    .slice(-RECENT_CYCLES);

  const runs = starts.slice(-RECENT_CYCLES).map((start) => {
    let length = 1;
    while (periodDays.has(addDays(start, length))) length++;
    return length;
  });

  return {
    starts,
    periodDays,
    cycleLength: gaps.length ? Math.round(average(gaps)) : DEFAULT_CYCLE_LENGTH,
    periodLength: runs.length ? Math.round(average(runs)) : DEFAULT_PERIOD_LENGTH,
    today,
  };
}

export type PhaseInfo = {
  phase: Phase;
  /** Day of the cycle, 1 on the first day of the period. */
  cycleDay: number;
  /** A future day, or a period day not marked yet: an estimate, shown lighter. */
  predicted: boolean;
};

/** Phase of `date`'s cycle given that cycle's length, ignoring marked period days. */
function phaseForDay(cycleDay: number, cycleLength: number, periodLength: number): Phase {
  const ovulationDay = Math.max(periodLength + 2, cycleLength - LUTEAL_DAYS);
  if (cycleDay <= periodLength) return 'menstrual';
  if (Math.abs(cycleDay - ovulationDay) <= 1) return 'ovulation';
  return cycleDay < ovulationDay ? 'follicular' : 'luteal';
}

/** Estimated phase of a date, or null when there's no period recorded before it. */
export function phaseOn(model: CycleModel, date: string): PhaseInfo | null {
  const { starts, periodDays, cycleLength, periodLength, today } = model;
  if (periodDays.has(date)) {
    const start = starts.filter((s) => s <= date).at(-1)!;
    return { phase: 'menstrual', cycleDay: daysBetween(start, date) + 1, predicted: false };
  }

  const index = starts.findLastIndex((s) => s <= date);
  if (index === -1) return null;
  const start = starts[index];
  const next = starts[index + 1];

  // A past cycle: its real length is known.
  if (next) {
    const cycleDay = daysBetween(start, date) + 1;
    const phase = phaseForDay(cycleDay, daysBetween(start, next), periodLength);
    // Unmarked days at the start of a recorded period weren't period days.
    return { phase: phase === 'menstrual' ? 'follicular' : phase, cycleDay, predicted: false };
  }

  // The current cycle and the ones after it are projected with the average length.
  const sinceStart = daysBetween(start, date);
  const future = date > today;
  if (!future) {
    if (sinceStart >= cycleLength + LATE_TOLERANCE) return null;
    const cycleDay = sinceStart + 1;
    // Past the expected length with no new period marked: still luteal (late).
    const phase = cycleDay > cycleLength ? 'luteal' : phaseForDay(cycleDay, cycleLength, periodLength);
    return { phase: phase === 'menstrual' ? 'follicular' : phase, cycleDay, predicted: false };
  }

  // If the expected period already passed unmarked, predictions start from today instead.
  const overdue = Math.max(0, daysBetween(start, today) - cycleLength + 1);
  const projected = sinceStart - overdue;
  if (projected < cycleLength) {
    return {
      phase: phaseForDay(projected + 1, cycleLength, periodLength),
      cycleDay: sinceStart + 1,
      predicted: true,
    };
  }
  const cyclesAhead = Math.floor(projected / cycleLength);
  if (cyclesAhead > CYCLES_AHEAD) return null;
  const cycleDay = (projected % cycleLength) + 1;
  return { phase: phaseForDay(cycleDay, cycleLength, periodLength), cycleDay, predicted: true };
}
