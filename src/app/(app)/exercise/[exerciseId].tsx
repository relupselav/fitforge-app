import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ExerciseFields } from '@/components/exercise-fields';
import { Button } from '@/components/ui/button';
import { FormScreen } from '@/components/ui/form-screen';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/states';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { spacing } from '@/constants/theme';
import {
  exerciseSubtitle,
  useDeleteExercise,
  useExercise,
  useSaveExerciseNote,
  useUpdateExercise,
  type Exercise,
  type ExerciseFields as ExerciseFieldValues,
} from '@/data/exercises';
import { confirm } from '@/lib/confirm';

/** Personalizes an exercise: a personal note on any exercise; full editing of the user's own ones. */
export default function ExerciseScreen() {
  const { exerciseId } = useLocalSearchParams<{ exerciseId: string }>();
  const exercise = useExercise(exerciseId);

  if (exercise.isPending) return <LoadingState />;
  if (exercise.isError) return <ErrorState error={exercise.error} onRetry={exercise.refetch} />;
  if (!exercise.data) return <EmptyState title="Ejercicio no encontrado" />;

  // Keyed so the form state starts fresh from the loaded exercise.
  return <ExerciseEditor key={exercise.data.id} exercise={exercise.data} />;
}

function ExerciseEditor({ exercise }: { exercise: Exercise }) {
  const updateExercise = useUpdateExercise(exercise.id);
  const saveNote = useSaveExerciseNote(exercise.id);
  const deleteExercise = useDeleteExercise();

  const [fields, setFields] = useState<ExerciseFieldValues>(exercise);
  const [nameError, setNameError] = useState<string | null>(null);
  const [note, setNote] = useState(exercise.note ?? '');

  const saving = updateExercise.isPending || saveNote.isPending;
  const error = updateExercise.error ?? saveNote.error ?? deleteExercise.error;

  const handleSave = async () => {
    if (exercise.isCustom && !fields.name.trim()) {
      setNameError('Ponle un nombre al ejercicio.');
      return;
    }
    setNameError(null);
    try {
      if (exercise.isCustom) await updateExercise.mutateAsync(fields);
      if (note.trim() !== (exercise.note ?? '')) await saveNote.mutateAsync(note);
      router.back();
    } catch {
      // The failing mutation exposes its error, shown below.
    }
  };

  const handleDelete = async () => {
    const ok = await confirm(
      'Eliminar ejercicio',
      'Se quitará de las rutinas que lo usan. No se puede eliminar si ya tiene series en tu historial.',
    );
    if (!ok) return;
    deleteExercise.mutate(exercise.id, { onSuccess: () => router.back() });
  };

  return (
    <FormScreen>
      {exercise.isCustom ? (
        <ExerciseFields value={fields} onChange={setFields} nameError={nameError} />
      ) : (
        <View style={styles.summary}>
          <Text variant="heading">{exercise.name}</Text>
          <Text variant="caption">{exerciseSubtitle(exercise)}</Text>
          {exercise.description ? (
            <Text variant="body" color="textMuted">
              {exercise.description}
            </Text>
          ) : null}
        </View>
      )}

      <TextField
        label="Nota personal"
        placeholder="Ej. Asiento en 4, polea A, agarre neutro"
        value={note}
        onChangeText={setNote}
        multiline
      />
      <Text variant="caption">Se muestra en tus rutinas y mientras entrenas.</Text>

      {error ? (
        <Text variant="label" color="danger">
          {error.message}
        </Text>
      ) : null}
      <Button title="Guardar" onPress={handleSave} loading={saving} />
      {exercise.isCustom ? (
        <Button title="Eliminar ejercicio" variant="danger" onPress={handleDelete} loading={deleteExercise.isPending} />
      ) : null}
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  summary: { gap: spacing.xs },
});
