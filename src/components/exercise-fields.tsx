import { StyleSheet, View } from 'react-native';

import { Chip } from '@/components/ui/chip';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { spacing } from '@/constants/theme';
import { MUSCLE_GROUPS } from '@/constants/muscle-groups';
import type { ExerciseFields as ExerciseFieldValues } from '@/data/exercises';

type ExerciseFieldsProps = {
  value: ExerciseFieldValues;
  onChange: (value: ExerciseFieldValues) => void;
  nameError?: string | null;
  autoFocus?: boolean;
};

/** Name, muscle group, equipment, variant and description inputs of a personal exercise. */
export function ExerciseFields({ value, onChange, nameError, autoFocus }: ExerciseFieldsProps) {
  const set = (patch: Partial<ExerciseFieldValues>) => onChange({ ...value, ...patch });

  return (
    <>
      <TextField
        label="Nombre"
        placeholder="Ej. Remo Hammer"
        value={value.name}
        onChangeText={(name) => set({ name })}
        error={nameError}
        autoFocus={autoFocus}
      />
      <View style={styles.group}>
        <Text variant="label" color="textMuted">
          Grupo muscular
        </Text>
        <View style={styles.chips}>
          {MUSCLE_GROUPS.map((group) => (
            <Chip
              key={group}
              label={group}
              selected={value.muscle_group === group}
              // Tapping the selected group clears it.
              onPress={() => set({ muscle_group: value.muscle_group === group ? null : group })}
            />
          ))}
        </View>
      </View>
      <TextField
        label="Equipo (opcional)"
        placeholder="Ej. Máquina, Polea, Mancuernas"
        value={value.equipment ?? ''}
        onChangeText={(equipment) => set({ equipment })}
      />
      <TextField
        label="Variante (opcional)"
        placeholder="Ej. Agarre supino, Unilateral, Sentado"
        value={value.variant ?? ''}
        onChangeText={(variant) => set({ variant })}
      />
      <TextField
        label="Descripción (opcional)"
        placeholder="Cómo se hace"
        value={value.description ?? ''}
        onChangeText={(description) => set({ description })}
        multiline
      />
    </>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.xs },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
