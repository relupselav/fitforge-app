/** Central query-key factory so invalidations stay consistent. */
export const queryKeys = {
  plans: ['plans'] as const,
  plan: (planId: string) => ['plans', planId] as const,
  workouts: ['workouts'] as const,
  workout: (workoutId: string) => ['workouts', workoutId] as const,
  exercises: ['exercises'] as const,
  logs: ['logs'] as const,
  log: (logId: string) => ['logs', logId] as const,
  lastWeights: ['last-weights'] as const,
  profile: (userId: string) => ['profile', userId] as const,
  cycleDays: ['cycle-days'] as const,
  sessionDraft: ['session-draft'] as const,
};
