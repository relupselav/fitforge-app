import type { MaterialIcons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';

/** How a session felt: five outline faces in the style of the original design (Material "sentiment" icons). */
export const MOODS: { value: number; icon: ComponentProps<typeof MaterialIcons>['name']; label: string }[] = [
  { value: 1, icon: 'sentiment-very-dissatisfied', label: 'Muy mal' },
  { value: 2, icon: 'sentiment-dissatisfied', label: 'Mal' },
  { value: 3, icon: 'sentiment-neutral', label: 'Normal' },
  { value: 4, icon: 'sentiment-satisfied', label: 'Bien' },
  { value: 5, icon: 'sentiment-very-satisfied', label: 'Genial' },
];

/** The face for a stored mood (1-5), or null when the session wasn't rated. */
export function moodOf(value: number | null | undefined) {
  if (value === null || value === undefined) return null;
  return MOODS.reduce((best, mood) => (Math.abs(mood.value - value) < Math.abs(best.value - value) ? mood : best));
}
