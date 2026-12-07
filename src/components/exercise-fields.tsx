import { StyleSheet, View } from 'react-native';

import { Chip } from '@/components/ui/chip';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { spacing } from '@/constants/theme';
import { MUSCLE_GROUPS } from '@/constants/muscle-groups';
import type { ExerciseFields as ExerciseFieldValues } from '@/data/exercises';
import { LOAD_TYPES } from '@/lib/load';

type ExerciseFieldsProps = {
  value: ExerciseFieldValues;
  onChange: (value: ExerciseFieldValues) => void;
  nameError?: string | null;
  autoFocus?: boolean;
};

/** Name, muscle group, equipment, load type, unilateral support, variant and description inputs of a personal exercise. */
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
      <View style={styles.group}>
        <Text variant="label" color="textMuted">
          Carga
        </Text>
        <View style={styles.chips}>
          {LOAD_TYPES.map((option) => (
            <Chip
              key={option.value}
              label={option.label}
              selected={value.loadType === option.value}
              onPress={() => set({ loadType: option.value })}
            />
          ))}
        </View>
        <Text variant="caption">
          {value.loadType === 'bodyweight'
            ? 'Registras solo las repeticiones.'
            : value.loadType === 'assisted'
              ? 'El peso que registras es la ayuda de la máquina o banda: menos ayuda es más difícil.'
              : 'Registras el peso que levantas.'}
        </Text>
      </View>
      <View style={styles.group}>
        <View style={styles.chips}>
          <Chip
            label="Se puede hacer unilateral"
            selected={value.supportsUnilateral}
            onPress={() => set({ supportsUnilateral: !value.supportsUnilateral })}
          />
        </View>
        <Text variant="caption">Tus rutinas mostrarán el interruptor “Unilateral” para este ejercicio.</Text>
      </View>
      <TextField
        label="Variante (opcional)"
        placeholder="Ej. Agarre supino, Sentado"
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
