import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { FormScreen } from '@/components/ui/form-screen';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';

type WorkoutNameFormProps = {
  initialName: string;
  submitLabel: string;
  onSubmit: (name: string) => void;
  submitting: boolean;
  error?: Error | null;
};

/** Single-field form for renaming a routine. */
export function WorkoutNameForm({ initialName, submitLabel, onSubmit, submitting, error }: WorkoutNameFormProps) {
  const [name, setName] = useState(initialName);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setValidationError('Ponle un nombre a la rutina.');
      return;
    }
    setValidationError(null);
    onSubmit(trimmed);
  };

  return (
    <FormScreen>
      <TextField
        label="Nombre"
        placeholder="Ej. Pierna"
        value={name}
        onChangeText={setName}
        error={validationError}
        autoFocus
        selectTextOnFocus
        returnKeyType="done"
        onSubmitEditing={handleSubmit}
      />
      {error ? (
        <Text variant="label" color="danger">
          {error.message}
        </Text>
      ) : null}
      <Button title={submitLabel} onPress={handleSubmit} loading={submitting} />
    </FormScreen>
  );
}
