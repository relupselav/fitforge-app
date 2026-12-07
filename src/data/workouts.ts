import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/data/query-keys';
import { formatRepRange, type RepRange } from '@/lib/format';
import { toLoadType } from '@/lib/load';
import { supabase } from '@/lib/supabase';

/** Target sets and rep range for one exercise of a routine. */
export type ExerciseTarget = { exerciseId: string; sets: number; reps: RepRange };

/** A routine exercise's editable targets and whether it is done one side at a time. */
export type ExerciseTargetUpdate = { id: string; sets: number; reps: RepRange; unilateral: boolean };

/** Targets given to newly added exercises; editable afterwards. */
export const DEFAULT_TARGET = { sets: 3, reps: { min: 8, max: 12 } } as const;

const toTargetRow = (e: ExerciseTarget) => ({
  exercise_id: e.exerciseId,
  target_sets: e.sets,
  target_reps: formatRepRange(e.reps),
});

/** Refreshes every list that shows routines or their exercise counts. */
function invalidateRoutineLists(queryClient: QueryClient) {
  queryClient.invalidateQueries({ queryKey: queryKeys.workouts, exact: true });
  queryClient.invalidateQueries({ queryKey: queryKeys.plans });
}

/** All of the user's routines, oldest first, with the plans they belong to and their exercise count. */
export function useWorkouts() {
  return useQuery({
    queryKey: queryKeys.workouts,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('workouts')
        .select('id, name, plan_workouts(plan:plans(id, name)), workout_exercises(count)')
        .order('created_at', { ascending: true });
      if (error) throw error;
      return data.map(({ workout_exercises, plan_workouts, ...workout }) => ({
        ...workout,
        plans: plan_workouts.map(({ plan }) => plan),
        exerciseCount: workout_exercises[0]?.count ?? 0,
      }));
    },
  });
}

/** One routine with its exercises in display order, each with the user's personal note. */
export function useWorkout(workoutId: string) {
  return useQuery({
    queryKey: queryKeys.workout(workoutId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('workouts')
        .select(
          'id, name, description, workout_exercises(id, target_sets, target_reps, unilateral, position, exercise:exercises(id, name, equipment, variant, muscle_group, load_type, supports_unilateral, user_id, exercise_notes(note)))',
        )
        .eq('id', workoutId)
        .order('position', { referencedTable: 'workout_exercises', ascending: true })
        .single();
      if (error) throw error;
      return {
        ...data,
        workout_exercises: data.workout_exercises.map(({ exercise, ...item }) => ({
          ...item,
          // Null when the exercise was deleted.
          exercise: exercise && {
            id: exercise.id,
            name: exercise.name,
            equipment: exercise.equipment,
            variant: exercise.variant,
            muscle_group: exercise.muscle_group,
            loadType: toLoadType(exercise.load_type),
            supportsUnilateral: exercise.supports_unilateral,
            isCustom: exercise.user_id !== null,
            note: exercise.exercise_notes[0]?.note ?? null,
          },
        })),
      };
    },
  });
}

export type WorkoutDetail = NonNullable<ReturnType<typeof useWorkout>['data']>;
export type WorkoutExerciseItem = WorkoutDetail['workout_exercises'][number];

/** Creates a routine with its exercises through the `create_workout` RPC and resolves with its id. */
export function useCreateWorkout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { name: string; exercises: ExerciseTarget[] }) => {
      const { data, error } = await supabase.rpc('create_workout', {
        p_name: input.name,
        p_exercises: input.exercises.map(toTargetRow),
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => invalidateRoutineLists(queryClient),
  });
}

/** Renames a routine. */
export function useRenameWorkout(workoutId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (name: string) => {
      const { error } = await supabase.from('workouts').update({ name }).eq('id', workoutId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.workout(workoutId) });
      invalidateRoutineLists(queryClient);
    },
  });
}

/** Deletes a routine; its logs are kept. */
export function useDeleteWorkout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (workoutId: string) => {
      const { error } = await supabase.from('workouts').delete().eq('id', workoutId);
      if (error) throw error;
    },
    onSuccess: () => invalidateRoutineLists(queryClient),
  });
}

/** Appends exercises after the routine's current last position. */
export function useAddWorkoutExercises(workoutId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { exercises: ExerciseTarget[]; startPosition: number }) => {
      const { error } = await supabase.from('workout_exercises').insert(
        input.exercises.map((e, i) => ({
          ...toTargetRow(e),
          workout_id: workoutId,
          position: input.startPosition + i,
        })),
      );
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.workout(workoutId) });
      invalidateRoutineLists(queryClient);
    },
  });
}

/** Updates an exercise's target sets and reps and whether it is done one side at a time. */
export function useUpdateWorkoutExercise(workoutId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: ExerciseTargetUpdate) => {
      const { error } = await supabase
        .from('workout_exercises')
        .update({
          target_sets: input.sets,
          target_reps: formatRepRange(input.reps),
          unilateral: input.unilateral,
        })
        .eq('id', input.id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.workout(workoutId) }),
  });
}

/** Removes an exercise from a routine; logged sets that used it are kept. */
export function useRemoveWorkoutExercise(workoutId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (workoutExerciseId: string) => {
      const { error } = await supabase.from('workout_exercises').delete().eq('id', workoutExerciseId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.workout(workoutId) });
      invalidateRoutineLists(queryClient);
    },
  });
}

/**
 * Saves a new order for a routine's exercises through the `reorder_workout_exercises` RPC.
 * The cached routine is reordered right away and restored if saving fails.
 */
export function useReorderWorkoutExercises(workoutId: string) {
  const queryClient = useQueryClient();
  const queryKey = queryKeys.workout(workoutId);
  return useMutation({
    mutationFn: async (orderedIds: string[]) => {
      const { error } = await supabase.rpc('reorder_workout_exercises', {
        p_workout_id: workoutId,
        p_ids: orderedIds,
      });
      if (error) throw error;
    },
    onMutate: async (orderedIds) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<WorkoutDetail>(queryKey);
      if (previous) {
        const byId = new Map(previous.workout_exercises.map((we) => [we.id, we]));
        queryClient.setQueryData<WorkoutDetail>(queryKey, {
          ...previous,
          workout_exercises: orderedIds.flatMap((id, position) => {
            const item = byId.get(id);
            return item ? [{ ...item, position }] : [];
          }),
        });
      }
      return { previous };
    },
    onError: (_error, _ids, context) => {
      if (context?.previous) queryClient.setQueryData(queryKey, context.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  });
}
