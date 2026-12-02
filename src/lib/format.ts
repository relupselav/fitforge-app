import type { WeightUnit } from '@/lib/weight';

/** Inclusive repetition range; min equals max for a fixed count. */
export type RepRange = { min: number; max: number };

const DEFAULT_REP_RANGE: RepRange = { min: 8, max: 12 };

/** Parses the `target_reps` text column: "8-12", "8–12" or "10". */
export function parseRepRange(value: string | null | undefined): RepRange {
  if (!value) return DEFAULT_REP_RANGE;
  const [min, max] = value.split(/[-–]/).map((part) => Number.parseInt(part.trim(), 10));
  if (!Number.isFinite(min)) return DEFAULT_REP_RANGE;
  return { min, max: Number.isFinite(max) ? max : min };
}

/** "8-12", or "10" when min and max match. */
export function formatRepRange({ min, max }: RepRange): string {
  return min === max ? String(min) : `${min}-${max}`;
}

/** Human-readable duration: "1 h 5 min", "12 min" or "40 s". */
export function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  const hours = Math.floor(s / 3600);
  const minutes = Math.floor((s % 3600) / 60);
  const seconds = s % 60;
  if (hours > 0) return `${hours} h ${minutes} min`;
  if (minutes > 0) return `${minutes} min`;
  return `${seconds} s`;
}

/** mm:ss for countdowns. */
export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.ceil(totalSeconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

const dateFormatter = new Intl.DateTimeFormat('es', { weekday: 'short', day: 'numeric', month: 'short' });

/** Short localized date, e.g. "lun, 24 nov". */
export function formatDate(value: string | null | undefined): string {
  if (!value) return '';
  // `date` columns come as YYYY-MM-DD; parse as local time, not UTC.
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00`) : new Date(value);
  return dateFormatter.format(date);
}

/** Weight with its unit and at most one decimal; zero or missing is "Sin peso". */
export function formatWeight(weight: number | null | undefined, unit: WeightUnit = 'kg'): string {
  if (!weight) return 'Sin peso';
  return `${Number.isInteger(weight) ? weight : weight.toFixed(1)} ${unit}`;
}

/** Count followed by the singular or plural word. */
export function pluralize(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

/** h:mm:ss (or m:ss under an hour) for a running clock. */
export function formatElapsed(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(s / 3600);
  const minutes = Math.floor((s % 3600) / 60);
  const seconds = String(s % 60).padStart(2, '0');
  return hours > 0 ? `${hours}:${String(minutes).padStart(2, '0')}:${seconds}` : `${minutes}:${seconds}`;
}

/**
 * The routine numbers of the exercises in the order they were done, e.g. "3 · 1 · 2 · 4".
 * Takes each set's planned position (0-based) in performed order; sets without a valid
 * position are skipped, and the result is null when none has one.
 */
export function formatExerciseOrder(plannedPositions: (number | null | undefined)[]): string | null {
  const order = [...new Set(plannedPositions.filter((p): p is number => Number.isInteger(p)))];
  return order.length ? order.map((p) => p + 1).join(' · ') : null;
}
