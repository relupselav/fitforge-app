import { Link, router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';
import ReorderableList, { reorderItems, useReorderableDrag } from 'react-native-reorderable-list';

import { ExerciseConfigRow, type ExerciseConfig } from '@/components/exercise-config-row';
import { BottomBar } from '@/components/ui/bottom-bar';
import { Button } from '@/components/ui/button';
import { HeaderButton } from '@/components/ui/header-button';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/states';
import { Text } from '@/components/ui/text';
import { spacing } from '@/constants/theme';
import {
  useDeleteWorkout,
  useRemoveWorkoutExercise,
  useReorderWorkoutExercises,
  useUpdateWorkoutExercise,
  useWorkout,
  type WorkoutExerciseItem,
} from '@/data/workouts';
import { exerciseSetup } from '@/data/exercises';
import { useSessionDraft } from '@/data/session-draft';
import { confirm } from '@/lib/confirm';
import { parseRepRange } from '@/lib/format';
import { useTheme } from '@/providers/theme-provider';

const toConfig = (item: WorkoutExerciseItem): ExerciseConfig => ({
  sets: item.target_sets ?? 3,
  reps: parseRepRange(item.target_reps),
  unilateral: item.unilateral,
});

/** A routine's exercises with inline editing of targets and the entry point to start a session. */
export default function WorkoutScreen() {
  const { workoutId } = useLocalSearchParams<{ workoutId: string }>();
  const workout = useWorkout(workoutId);
  const deleteWorkout = useDeleteWorkout();
  const updateExercise = useUpdateWorkoutExercise(workoutId);
  const removeExercise = useRemoveWorkoutExercise(workoutId);
  const reorderExercises = useReorderWorkoutExercises(workoutId);
  const sessionDraft = useSessionDraft();
  const hasUnfinishedSession = sessionDraft.data?.workoutId === workoutId;

  // The row being edited and its unsaved values.
  const [draft, setDraft] = useState<{ id: string; config: ExerciseConfig } | null>(null);

  const handleDelete = async () => {
    const ok = await confirm('Eliminar rutina', 'Se eliminará esta rutina. Tu historial se conserva.');
    if (!ok) return;
    deleteWorkout.mutate(workoutId, { onSuccess: () => router.back() });
  };

  const handleRemove = async (item: WorkoutExerciseItem) => {
    const ok = await confirm(
      'Quitar ejercicio',
      `¿Quitar ${item.exercise?.name ?? 'este ejercicio'} del workout?`,
      'Quitar',
    );
    if (!ok) return;
    removeExercise.mutate(item.id, { onSuccess: () => setDraft(null) });
  };

  if (workout.isPending) return <LoadingState />;
  if (workout.isError) return <ErrorState error={workout.error} onRetry={workout.refetch} />;

  const items = workout.data.workout_exercises;
  const mutationError = updateExercise.error ?? removeExercise.error ?? reorderExercises.error ?? deleteWorkout.error;

  return (
    <View style={styles.flex}>
      <Stack.Screen
        options={{
          title: workout.data.name,
          headerRight: () => (
            <View style={styles.headerActions}>
              <HeaderButton
                icon="create-outline"
                accessibilityLabel="Renombrar rutina"
                onPress={() => router.push({ pathname: '/workout/[workoutId]/rename', params: { workoutId } })}
              />
              <HeaderButton
                icon="trash-outline"
                accessibilityLabel="Eliminar rutina"
                onPress={handleDelete}
                disabled={deleteWorkout.isPending}
              />
            </View>
          ),
        }}
      />
      <ReorderableList
        data={items}
        onReorder={({ from, to }) => reorderExercises.mutate(reorderItems(items, from, to).map((item) => item.id))}
        // Reordering is paused while a row is open for editing.
        dragEnabled={draft === null}
        keyExtractor={(item) => item.id}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.header}>
            {workout.data.description ? (
              <Text variant="body" color="textMuted">
                {workout.data.description}
              </Text>
            ) : null}
            {mutationError ? (
              <Text variant="label" color="danger">
                {mutationError.message}
              </Text>
            ) : null}
          </View>
        }
        ListEmptyComponent={<EmptyState title="Sin ejercicios" message="Añade los ejercicios de esta rutina." />}
        renderItem={({ item }) => {
          const editing = draft?.id === item.id;
          return (
            <View style={styles.item}>
              <ExerciseConfigRow
                leading={items.length > 1 && draft === null ? <DragHandle /> : undefined}
                name={item.exercise?.name ?? 'Ejercicio eliminado'}
                setup={item.exercise && exerciseSetup(item.exercise)}
                note={item.exercise?.note}
                // Also shown when the exercise no longer supports it, so the switch can be turned off.
                supportsUnilateral={item.exercise?.supportsUnilateral || item.unilateral}
                value={editing ? draft.config : toConfig(item)}
                onChange={(config) => setDraft({ id: item.id, config })}
                expanded={editing}
                onToggle={() => setDraft(editing ? null : { id: item.id, config: toConfig(item) })}
                actions={
                  <>
                    {/* The user's own exercises are edited here, now that there's no exercises tab. */}
                    {item.exercise?.isCustom ? (
                      <Button
                        title="Editar ejercicio"
                        variant="ghost"
                        onPress={() =>
                          router.push({ pathname: '/exercise/[exerciseId]', params: { exerciseId: item.exercise!.id } })
                        }
                      />
                    ) : null}
                    <Button title="Quitar" variant="danger" onPress={() => handleRemove(item)} />
                    <Button
                      title="Guardar"
                      variant="secondary"
                      loading={updateExercise.isPending}
                      onPress={() =>
                        draft &&
                        updateExercise.mutate({ id: item.id, ...draft.config }, { onSuccess: () => setDraft(null) })
                      }
                    />
                  </>
                }
              />
            </View>
          );
        }}
      />
      <BottomBar>
        <Link href={{ pathname: '/workout/[workoutId]/add', params: { workoutId } }} asChild>
          <Button title="Añadir ejercicios" variant={items.length ? 'secondary' : 'primary'} />
        </Link>
        {items.length ? (
          <Link href={{ pathname: '/workout/[workoutId]/session', params: { workoutId } }} asChild>
            <Button title={hasUnfinishedSession ? 'Continuar entrenamiento' : 'Empezar entrenamiento'} />
          </Link>
        ) : null}
      </BottomBar>
    </View>
  );
}

/** Grip that starts dragging its row as soon as it's pressed. */
function DragHandle() {
  const { colors } = useTheme();
  const drag = useReorderableDrag();
  return (
    <Pressable accessibilityLabel="Arrastrar para reordenar" onPressIn={drag} hitSlop={8} style={styles.handle}>
      <Ionicons name="reorder-three" size={24} color={colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  list: { flexGrow: 1, padding: spacing.xl },
  // Spacing via padding: the reorderable list measures cells, so it avoids `gap`.
  item: { paddingBottom: spacing.sm },
  handle: { paddingLeft: spacing.lg, paddingVertical: spacing.lg },
  header: { gap: spacing.sm },
  headerActions: { flexDirection: 'row', gap: spacing.lg },
});
