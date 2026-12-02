import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/data/query-keys';
import { supabase } from '@/lib/supabase';

/** The user's plans, newest first, with their routine count. */
export function usePlans() {
  return useQuery({
    queryKey: queryKeys.plans,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('plans')
        .select('id, name, goal, plan_workouts(count)')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data.map(({ plan_workouts, ...plan }) => ({ ...plan, workoutCount: plan_workouts[0]?.count ?? 0 }));
    },
  });
}

/** One plan with its routines, oldest routine first. */
export function usePlan(planId: string) {
  return useQuery({
    queryKey: queryKeys.plan(planId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('plans')
        .select('id, name, goal, plan_workouts(workout:workouts(id, name, created_at, workout_exercises(count)))')
        .eq('id', planId)
        .single();
      if (error) throw error;
      const { plan_workouts, ...plan } = data;
      // Ordered here: PostgREST can't order a parent by a column of a nested embed.
      const workouts = plan_workouts
        .map(({ workout }) => workout)
        .sort((a, b) => (a.created_at ?? '').localeCompare(b.created_at ?? ''))
        .map(({ workout_exercises, created_at: _createdAt, ...workout }) => ({
          ...workout,
          exerciseCount: workout_exercises[0]?.count ?? 0,
        }));
      return { ...plan, workouts };
    },
  });
}

/**
 * Creates (`planId` null) or updates a plan and sets which routines belong to it,
 * through the `save_plan` RPC. A routine can be in several plans, so this never
 * removes routines from other plans. Resolves with the plan id.
 */
export function useSavePlan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { planId: string | null; name: string; goal: string; workoutIds: string[] }) => {
      const { data, error } = await supabase.rpc('save_plan', {
        p_plan_id: input.planId,
        p_name: input.name,
        p_goal: input.goal,
        p_workout_ids: input.workoutIds,
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.plans });
      queryClient.invalidateQueries({ queryKey: queryKeys.workouts, exact: true });
    },
  });
}

/** Deletes a plan; its routines stay in the routine list, ungrouped. */
export function useDeletePlan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (planId: string) => {
      const { error } = await supabase.from('plans').delete().eq('id', planId);
      if (error) throw error;
    },
    // `exact` so the deleted plan's own detail query isn't refetched (it would 404).
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.plans, exact: true });
      queryClient.invalidateQueries({ queryKey: queryKeys.workouts, exact: true });
    },
  });
}
