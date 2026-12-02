/**
 * Weight units. The gym mixes them (dumbbells in lb, barbell plates in kg), so each set
 * is stored with the unit it was logged in; totals (volume) are converted to kg.
 */
export type WeightUnit = 'kg' | 'lb';

/** Exact by definition. */
const KG_PER_LB = 0.45359237;

/** Stepper increment per unit: the smallest usual jump on the equipment. */
export const WEIGHT_STEP: Record<WeightUnit, number> = { kg: 2.5, lb: 5 };

/** Narrows a database value; anything unexpected is treated as kg, the column default. */
export function toWeightUnit(value: string | null | undefined): WeightUnit {
  return value === 'lb' ? 'lb' : 'kg';
}

/** The other unit, for a kg ⇄ lb toggle. */
export function otherWeightUnit(unit: WeightUnit): WeightUnit {
  return unit === 'kg' ? 'lb' : 'kg';
}

/** Weight converted to kg, for totals across sets that may use different units. */
export function toKg(weight: number, unit: WeightUnit): number {
  return unit === 'lb' ? weight * KG_PER_LB : weight;
}

/** Weight converted between units, rounded to one decimal (20 kg → 44.1 lb). */
export function convertWeight(weight: number, from: WeightUnit, to: WeightUnit): number {
  if (from === to) return weight;
  const converted = to === 'kg' ? weight * KG_PER_LB : weight / KG_PER_LB;
  return Math.round(converted * 10) / 10;
}
