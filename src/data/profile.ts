import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/data/query-keys';
import { supabase } from '@/lib/supabase';

/** The signed-in user's profile row. */
export function useProfile(userId: string) {
  return useQuery({
    queryKey: queryKeys.profile(userId),
    queryFn: async () => {
      const { data, error } = await supabase.from('users').select('id, name, email').eq('id', userId).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

/** Updates the display name; an empty name is stored as null. */
export function useUpdateProfileName(userId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (name: string) => {
      const { error } = await supabase
        .from('users')
        .update({ name: name.trim() || null })
        .eq('id', userId);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.profile(userId) }),
  });
}
