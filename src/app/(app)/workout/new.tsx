import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ExercisePicker } from '@/components/exercise-picker';
import { BottomBar } from '@/components/ui/bottom-bar';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { spacing } from '@/constants/theme';
import { DEFAULT_TARGET, useCreateWorkout } from '@/data/workouts';

/** Creates a routine in one step: its name and its exercises. */
export default function NewWorkoutScreen() {
  const [name, setName] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const createWorkout = useCreateWorkout();

  const toggle = (id: string) =>
    setSelectedIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));

  const handleCreate = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setNameError('Ponle un nombre a la rutina.');
      return;
    }
    setNameError(null);
    createWorkout.mutate(
      {
        name: trimmed,
        exercises: selectedIds.map((exerciseId) => ({ exerciseId, ...DEFAULT_TARGET })),
      },
      { onSuccess: (workoutId) => router.replace({ pathname: '/workout/[workoutId]', params: { workoutId } }) },
    );
  };

  return (
    <View style={styles.flex}>
      <ExercisePicker
        selectedIds={selectedIds}
        onToggle={toggle}
        header={
          <View style={styles.name}>
            <TextField
              label="Nombre"
              placeholder="Ej. Pierna"
              value={name}
              onChangeText={(text) => {
                setName(text);
                if (nameError) setNameError(null);
              }}
              error={nameError}
              autoFocus
            />
          </View>
        }
      />
      <BottomBar>
        {createWorkout.isError ? (
          <Text variant="label" color="danger">
            {createWorkout.error.message}
          </Text>
        ) : null}
        <Button
          title={selectedIds.length ? `Crear rutina (${selectedIds.length})` : 'Elige ejercicios'}
          disabled={selectedIds.length === 0}
          loading={createWorkout.isPending}
          onPress={handleCreate}
        />
      </BottomBar>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  name: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: spacing.md },
});
