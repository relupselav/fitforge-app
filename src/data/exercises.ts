import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { useMemo, useState } from 'react';

import { queryKeys } from '@/data/query-keys';
import { toLoadType, type LoadType } from '@/lib/load';
import { supabase } from '@/lib/supabase';

/** Postgres error code for a foreign-key violation. */
const FOREIGN_KEY_VIOLATION = '23503';

/**
 * An exercise as the app uses it: the shared catalogue plus the user's own exercises
 * (row-level security returns only those), with the user's personal note if any.
 */
export type Exercise = {
  id: string;
  name: string;
  equipment: string | null;
  muscle_group: string | null;
  /** Grip, one side at a time or body position, e.g. "Agarre supino"; not part of the name. */
  variant: string | null;
  description: string | null;
  /** What a set's weight means: the load, nothing (bodyweight) or the assistance. */
  loadType: LoadType;
  /** Can be done one side at a time: routines offer a "Unilateral" switch for it. */
  supportsUnilateral: boolean;
  /** Created by the user (editable and deletable) rather than part of the shared catalogue. */
  isCustom: boolean;
  note: string | null;
};

/** The editable fields of a personal exercise. */
export type ExerciseFields = Pick<
  Exercise,
  'name' | 'equipment' | 'variant' | 'muscle_group' | 'description' | 'loadType' | 'supportsUnilateral'
>;

/** Every list that shows exercise names or notes: the catalogue and the routines. */
function invalidateExerciseLists(queryClient: QueryClient) {
  queryClient.invalidateQueries({ queryKey: queryKeys.exercises });
  queryClient.invalidateQueries({ queryKey: queryKeys.workouts });
}

/** Empty strings from form fields are stored as null. */
const toNullable = (value: string | null) => (value?.trim() ? value.trim() : null);

/** The catalogue and the user's own exercises, sorted by name, each with the user's note. */
export function useExercises() {
  return useQuery({
    queryKey: queryKeys.exercises,
    queryFn: async (): Promise<Exercise[]> => {
      const { data, error } = await supabase
        .from('exercises')
        .select(
          'id, name, equipment, variant, muscle_group, description, load_type, supports_unilateral, user_id, exercise_notes(note)',
        )
        .order('name');
      if (error) throw error;
      return data.map(({ user_id, load_type, supports_unilateral, exercise_notes, ...exercise }) => ({
        ...exercise,
        loadType: toLoadType(load_type),
        supportsUnilateral: supports_unilateral,
        isCustom: user_id !== null,
        note: exercise_notes[0]?.note ?? null,
      }));
    },
    // The catalogue rarely changes; the user's own edits invalidate it.
    staleTime: 60 * 60 * 1000,
  });
}

/** One exercise, read from the cached list so opening it needs no extra request. */
export function useExercise(exerciseId: string) {
  const exercises = useExercises();
  return { ...exercises, data: exercises.data?.find((e) => e.id === exerciseId) };
}

/** Creates a personal exercise and resolves with its id. */
export function useCreateExercise() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (fields: ExerciseFields) => {
      const { data, error } = await supabase
        .from('exercises')
        .insert({
          name: fields.name.trim(),
          equipment: toNullable(fields.equipment),
          variant: toNullable(fields.variant),
          muscle_group: toNullable(fields.muscle_group),
          description: toNullable(fields.description),
          load_type: fields.loadType,
          supports_unilateral: fields.supportsUnilateral,
        })
        .select('id')
        .single();
      if (error) throw error;
      return data.id;
    },
    onSuccess: () => invalidateExerciseLists(queryClient),
  });
}

/** Updates a personal exercise (catalogue rows are read-only and the update would match nothing). */
export function useUpdateExercise(exerciseId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (fields: ExerciseFields) => {
      const { error } = await supabase
        .from('exercises')
        .update({
          name: fields.name.trim(),
          equipment: toNullable(fields.equipment),
          variant: toNullable(fields.variant),
          muscle_group: toNullable(fields.muscle_group),
          description: toNullable(fields.description),
          load_type: fields.loadType,
          supports_unilateral: fields.supportsUnilateral,
        })
        .eq('id', exerciseId);
      if (error) throw error;
    },
    onSuccess: () => invalidateExerciseLists(queryClient),
  });
}

/**
 * Deletes a personal exercise; routines that use it lose that row.
 * The database refuses if the exercise has logged sets, so history is never orphaned.
 */
export function useDeleteExercise() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (exerciseId: string) => {
      const { error } = await supabase.from('exercises').delete().eq('id', exerciseId);
      if (error?.code === FOREIGN_KEY_VIOLATION) {
        throw new Error('Este ejercicio tiene series en tu historial y no se puede eliminar.');
      }
      if (error) throw error;
    },
    onSuccess: () => invalidateExerciseLists(queryClient),
  });
}

/** Saves the user's personal note on any exercise; an empty note removes it. */
export function useSaveExerciseNote(exerciseId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (note: string) => {
      const trimmed = note.trim();
      const { error } = trimmed
        ? await supabase
            .from('exercise_notes')
            .upsert(
              { exercise_id: exerciseId, note: trimmed, updated_at: new Date().toISOString() },
              { onConflict: 'user_id,exercise_id' },
            )
        : await supabase.from('exercise_notes').delete().eq('exercise_id', exerciseId);
      if (error) throw error;
    },
    onSuccess: () => invalidateExerciseLists(queryClient),
  });
}

/** Lowercase, accent-insensitive form of a string for search matching. */
const normalize = (value: string) =>
  value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

/** The distinct non-empty values of one field across the exercises, sorted. */
const distinctValues = (exercises: Exercise[] | undefined, field: 'muscle_group' | 'equipment') =>
  [...new Set((exercises ?? []).map((e) => e[field]).filter((v): v is string => !!v))].sort((a, b) =>
    a.localeCompare(b, 'es'),
  );

/** Search text + muscle-group and equipment filters over the exercise catalogue. */
export function useExerciseFilter(exercises: Exercise[] | undefined) {
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<string | null>(null);
  const [equipment, setEquipment] = useState<string | null>(null);

  const groups = useMemo(() => distinctValues(exercises, 'muscle_group'), [exercises]);
  const equipments = useMemo(() => distinctValues(exercises, 'equipment'), [exercises]);

  const filtered = useMemo(() => {
    const q = normalize(query.trim());
    return (exercises ?? []).filter(
      (e) =>
        (!group || e.muscle_group === group) &&
        (!equipment || e.equipment === equipment) &&
        (!q || [e.name, e.equipment, e.variant].some((text) => text && normalize(text).includes(q))),
    );
  }, [exercises, query, group, equipment]);

  return { query, setQuery, group, setGroup, groups, equipment, setEquipment, equipments, filtered };
}

/**
 * "Equipment · variant" (e.g. "Polea · Agarre supino"): what tells apart exercises that share
 * a name, so it is shown wherever the name is. Null when the exercise has neither.
 */
export function exerciseSetup(exercise: Pick<Exercise, 'equipment' | 'variant'>): string | null {
  return [exercise.equipment, exercise.variant].filter(Boolean).join(' · ') || null;
}

/** "Muscle group · equipment · variant" line for an exercise, marking the user's own ones. */
export function exerciseSubtitle(exercise: Pick<Exercise, 'muscle_group' | 'equipment' | 'variant' | 'isCustom'>) {
  return [exercise.muscle_group, exerciseSetup(exercise), exercise.isCustom ? 'Personal' : null]
    .filter(Boolean)
    .join(' · ');
}
