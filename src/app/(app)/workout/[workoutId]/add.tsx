import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ExercisePicker } from '@/components/exercise-picker';
import { BottomBar } from '@/components/ui/bottom-bar';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { DEFAULT_TARGET, useAddWorkoutExercises, useWorkout } from '@/data/workouts';

/** Adds exercises to an existing routine with default targets (editable afterwards). */
export default function AddExercisesScreen() {
  const { workoutId } = useLocalSearchParams<{ workoutId: string }>();
  const workout = useWorkout(workoutId);
  const addExercises = useAddWorkoutExercises(workoutId);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const existing = workout.data?.workout_exercises ?? [];
  const existingIds = existing.map((we) => we.exercise?.id).filter((id): id is string => !!id);
  const nextPosition = existing.reduce((max, we) => Math.max(max, we.position + 1), 0);

  const toggle = (id: string) =>
    setSelectedIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));

  const handleAdd = () =>
    addExercises.mutate(
      {
        startPosition: nextPosition,
        exercises: selectedIds.map((exerciseId) => ({ exerciseId, ...DEFAULT_TARGET })),
      },
      { onSuccess: () => router.back() },
    );

  return (
    <View style={styles.flex}>
      <ExercisePicker selectedIds={selectedIds} onToggle={toggle} excludeIds={existingIds} />
      <BottomBar>
        {addExercises.isError ? (
          <Text variant="label" color="danger">
            {addExercises.error.message}
          </Text>
        ) : null}
        <Button
          title={selectedIds.length ? `Añadir (${selectedIds.length})` : 'Elige ejercicios'}
          disabled={selectedIds.length === 0 || workout.isPending}
          loading={addExercises.isPending}
          onPress={handleAdd}
        />
      </BottomBar>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
});
