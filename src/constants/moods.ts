/** How a session felt, from 1 (very bad) to 5 (great): stored in workout_logs.mood. */
export const MOODS = [
  { value: 1, emoji: '😣', label: 'Muy mal' },
  { value: 2, emoji: '😕', label: 'Mal' },
  { value: 3, emoji: '😐', label: 'Normal' },
  { value: 4, emoji: '🙂', label: 'Bien' },
  { value: 5, emoji: '😄', label: 'Genial' },
] as const;

/** The face for a stored mood, or null when the session wasn't rated. */
export const moodOf = (value: number | null | undefined) => MOODS.find((m) => m.value === value) ?? null;
