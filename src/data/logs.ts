import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/data/query-keys';
import { toISODate } from '@/lib/cycle';
import { supabase } from '@/lib/supabase';
import { countsAsLoad, toLoadType } from '@/lib/load';
import { toKg, toWeightUnit, type WeightUnit } from '@/lib/weight';

/** A set completed during a session, before it is saved. */
export type PerformedSet = {
  workoutExerciseId: string;
  exerciseId: string;
  setNumber: number;
  reps: number;
  /** As written on the equipment, in `weightUnit`; the assistance for assisted exercises, null for bodyweight. */
  weight: number | null;
  weightUnit: WeightUnit;
  /** Done one side at a time; kept apart from two-sided sets for the last weight. */
  unilateral: boolean;
  /** The exercise's place in the routine (0-based), whatever order the session followed. */
  plannedPosition: number;
};

/**
 * Latest logged sessions with their set count, total volume (reps × external weight, converted to kg)
 * and their sets, which the by-phase stats group by exercise.
 */
export function useLogs() {
  return useQuery({
    queryKey: queryKeys.logs,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('workout_logs')
        .select(
          'id, date, created_at, duration_seconds, mood, notes, workout:workouts(name), sets(reps, weight, weight_unit, unilateral, exercise:exercises(id, name, equipment, variant, load_type))',
        )
        .order('created_at', { ascending: false })
        .limit(100);
      if (error) throw error;
      return data.map(({ sets, ...log }) => ({
        ...log,
        sets,
        setCount: sets.length,
        // Only external weight counts: bodyweight sets have none and assisted sets record the help.
        volume: sets
          .filter((s) => countsAsLoad(toLoadType(s.exercise?.load_type)))
          .reduce((sum, s) => sum + (s.reps ?? 0) * toKg(s.weight ?? 0, toWeightUnit(s.weight_unit)), 0),
      }));
    },
  });
}

/** One logged session with its mood and comment, and its sets in the order they were done. */
export function useLog(logId: string) {
  return useQuery({
    queryKey: queryKeys.log(logId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('workout_logs')
        .select(
          'id, date, created_at, duration_seconds, mood, notes, workout:workouts(name), sets(id, set_number, reps, weight, weight_unit, unilateral, performed_order, planned_position, created_at, exercise:exercises(id, name, equipment, variant, load_type))',
        )
        .eq('id', logId)
        // Sessions logged before the order was recorded have no performed_order; they fall back to created_at.
        .order('performed_order', { referencedTable: 'sets', ascending: true, nullsFirst: false })
        .order('created_at', { referencedTable: 'sets', ascending: true })
        .single();
      if (error) throw error;
      return data;
    },
  });
}

/** Key of `useLastWeights`: unilateral and two-sided work of an exercise have their own last weight. */
export const lastWeightKey = (exerciseId: string, unilateral: boolean) =>
  `${exerciseId}:${unilateral ? 'unilateral' : 'bilateral'}`;

/**
 * Most recent weight and its unit per exercise and side mode (see `lastWeightKey`), to prefill
 * the session inputs: an exercise last done in lb starts in lb.
 */
export function useLastWeights(exerciseIds: string[]) {
  return useQuery({
    queryKey: [...queryKeys.lastWeights, [...exerciseIds].sort()],
    enabled: exerciseIds.length > 0,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('sets')
        .select('exercise_id, weight, weight_unit, unilateral')
        .in('exercise_id', exerciseIds)
        .not('weight', 'is', null)
        .order('created_at', { ascending: false })
        .limit(200);
      if (error) throw error;
      const latest = new Map<string, { weight: number; unit: WeightUnit }>();
      for (const row of data) {
        if (!row.exercise_id || row.weight === null) continue;
        const key = lastWeightKey(row.exercise_id, row.unilateral);
        if (!latest.has(key)) latest.set(key, { weight: row.weight, unit: toWeightUnit(row.weight_unit) });
      }
      return latest;
    },
  });
}

/** Saves a finished session and its sets, in the order they were done, through the `log_workout` RPC. */
export function useLogWorkout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      workoutId: string;
      durationSeconds: number;
      sets: PerformedSet[];
      /** When the session started (ms since epoch): it is logged on that day, even if saved later. */
      startedAt: number;
    }) => {
      const start = new Date(input.startedAt);
      const { data, error } = await supabase.rpc('log_workout', {
        p_workout_id: input.workoutId,
        p_duration_seconds: input.durationSeconds,
        p_date: toISODate(start),
        p_started_at: start.toISOString(),
        p_sets: input.sets.map((s) => ({
          workout_exercise_id: s.workoutExerciseId,
          exercise_id: s.exerciseId,
          set_number: s.setNumber,
          reps: s.reps,
          weight: s.weight,
          weight_unit: s.weightUnit,
          unilateral: s.unilateral,
          planned_position: s.plannedPosition,
        })),
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.logs });
      queryClient.invalidateQueries({ queryKey: queryKeys.lastWeights });
    },
  });
}

/** Saves how a finished session felt (1-5, or null) and its optional comment, from the summary. */
export function useRateLog() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { logId: string; mood: number | null; notes: string }) => {
      const { error } = await supabase
        .from('workout_logs')
        .update({ mood: input.mood, notes: input.notes.trim() || null })
        .eq('id', input.logId);
      if (error) throw error;
    },
    onSuccess: (_data, { logId }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.logs });
      queryClient.invalidateQueries({ queryKey: queryKeys.log(logId) });
    },
  });
}
