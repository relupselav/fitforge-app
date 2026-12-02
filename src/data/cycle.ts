import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/data/query-keys';
import { supabase } from '@/lib/supabase';

/** What the user logged on one calendar day. */
export type CycleDay = {
  /** YYYY-MM-DD, local. */
  date: string;
  period: boolean;
  /** 1 (very low) to 5 (very high); null when not logged. */
  energy: number | null;
  symptoms: string[];
};

/** A day with nothing logged; its row is deleted rather than stored empty. */
export const isEmptyDay = (day: CycleDay) => !day.period && day.energy === null && day.symptoms.length === 0;

/** Every logged day, oldest first. A few rows a month, so all of them are loaded. */
export function useCycleDays() {
  return useQuery({
    queryKey: queryKeys.cycleDays,
    queryFn: async (): Promise<CycleDay[]> => {
      const { data, error } = await supabase
        .from('cycle_days')
        .select('date, period, energy, symptoms')
        .order('date')
        .limit(5000);
      if (error) throw error;
      return data;
    },
  });
}

/**
 * Saves one day: upserts it, or deletes the row when everything was cleared.
 * The calendar updates immediately and rolls back if the save fails.
 */
export function useSaveCycleDay() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (day: CycleDay) => {
      const { error } = isEmptyDay(day)
        ? await supabase.from('cycle_days').delete().eq('date', day.date)
        : await supabase
            .from('cycle_days')
            .upsert({ ...day, updated_at: new Date().toISOString() }, { onConflict: 'user_id,date' });
      if (error) throw error;
    },
    onMutate: async (day) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.cycleDays });
      const previous = queryClient.getQueryData<CycleDay[]>(queryKeys.cycleDays);
      queryClient.setQueryData<CycleDay[]>(queryKeys.cycleDays, (days = []) =>
        [...days.filter((d) => d.date !== day.date), ...(isEmptyDay(day) ? [] : [day])].sort((a, b) =>
          a.date.localeCompare(b.date),
        ),
      );
      return { previous };
    },
    onError: (_error, _day, context) => queryClient.setQueryData(queryKeys.cycleDays, context?.previous),
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.cycleDays }),
  });
}
