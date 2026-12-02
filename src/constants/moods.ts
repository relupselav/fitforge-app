import type { MaterialIcons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';

/**
 * How a session felt: the three faces of the original design (Material "sentiment" icons).
 * Stored in workout_logs.mood on its 1-5 scale as 1, 3 and 5, so averages stay comparable.
 */
export const MOODS: { value: number; icon: ComponentProps<typeof MaterialIcons>['name']; label: string }[] = [
  { value: 1, icon: 'sentiment-dissatisfied', label: 'Mal' },
  { value: 3, icon: 'sentiment-neutral', label: 'Normal' },
  { value: 5, icon: 'sentiment-satisfied', label: 'Bien' },
];

/** The face for a stored mood (the closest one for any value in between), or null when not rated. */
export function moodOf(value: number | null | undefined) {
  if (value === null || value === undefined) return null;
  return MOODS.reduce((best, mood) => (Math.abs(mood.value - value) < Math.abs(best.value - value) ? mood : best));
}
