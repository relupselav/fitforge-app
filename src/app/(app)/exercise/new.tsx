import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { ExerciseFields } from '@/components/exercise-fields';
import { Button } from '@/components/ui/button';
import { FormScreen } from '@/components/ui/form-screen';
import { Text } from '@/components/ui/text';
import { useCreateExercise, type ExerciseFields as ExerciseFieldValues } from '@/data/exercises';

/**
 * Creates a personal exercise, for anything missing from the catalogue.
 * `name` pre-fills the name, e.g. with the search that found nothing.
 */
export default function NewExerciseScreen() {
  const params = useLocalSearchParams<{ name?: string }>();
  const createExercise = useCreateExercise();
  const [fields, setFields] = useState<ExerciseFieldValues>({
    name: params.name ?? '',
    muscle_group: null,
    equipment: null,
    variant: null,
    description: null,
    loadType: 'weighted',
    supportsUnilateral: false,
  });
  const [nameError, setNameError] = useState<string | null>(null);

  const handleCreate = () => {
    if (!fields.name.trim()) {
      setNameError('Ponle un nombre al ejercicio.');
      return;
    }
    setNameError(null);
    createExercise.mutate(fields, { onSuccess: () => router.back() });
  };

  return (
    <FormScreen>
      <ExerciseFields
        value={fields}
        onChange={(value) => {
          setFields(value);
          if (nameError && value.name.trim()) setNameError(null);
        }}
        nameError={nameError}
        autoFocus={!params.name}
      />
      {createExercise.isError ? (
        <Text variant="label" color="danger">
          {createExercise.error.message}
        </Text>
      ) : null}
      <Button title="Crear ejercicio" onPress={handleCreate} loading={createExercise.isPending} />
    </FormScreen>
  );
}
