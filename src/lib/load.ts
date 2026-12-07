import { formatWeight } from '@/lib/format';
import type { WeightUnit } from '@/lib/weight';

/**
 * How an exercise is loaded (`exercises.load_type`), which decides what a set's weight means:
 * - weighted: external weight (machine, bar, dumbbells, weight belt); more is harder.
 * - bodyweight: the body is the load; sets have no weight.
 * - assisted: an assisted machine or band takes weight off; the weight is the assistance, so less is harder.
 */
export type LoadType = 'weighted' | 'bodyweight' | 'assisted';

/** Options of the custom-exercise form, in display order. */
export const LOAD_TYPES: { value: LoadType; label: string }[] = [
  { value: 'weighted', label: 'Con peso' },
  { value: 'bodyweight', label: 'Peso corporal' },
  { value: 'assisted', label: 'Asistida' },
];

/** Narrows a database value; anything unexpected is treated as weighted, the column default. */
export function toLoadType(value: string | null | undefined): LoadType {
  return value === 'bodyweight' || value === 'assisted' ? value : 'weighted';
}

/** Whether a set's weight is the load, so it counts towards volume and top weight. */
export const countsAsLoad = (loadType: LoadType) => loadType === 'weighted';

/**
 * One logged set as read in the session and the history:
 * "8 reps × 20 kg", "8 reps" (bodyweight) or "8 reps · asistencia 20 kg".
 */
export function formatSet(reps: number, weight: number | null, unit: WeightUnit, loadType: LoadType): string {
  const repsText = `${reps} reps`;
  switch (loadType) {
    case 'bodyweight':
      return repsText;
    case 'assisted':
      return weight ? `${repsText} · asistencia ${formatWeight(weight, unit)}` : `${repsText} · sin asistencia`;
    default:
      return `${repsText} × ${formatWeight(weight, unit)}`;
  }
}
