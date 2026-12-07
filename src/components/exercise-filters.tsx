import { ScrollView, StyleSheet, View } from 'react-native';

import { Chip } from '@/components/ui/chip';
import { TextField } from '@/components/ui/text-field';
import { spacing } from '@/constants/theme';
import type { useExerciseFilter } from '@/data/exercises';

type ExerciseFiltersProps = Pick<
  ReturnType<typeof useExerciseFilter>,
  'query' | 'setQuery' | 'group' | 'setGroup' | 'groups' | 'equipment' | 'setEquipment' | 'equipments'
>;

/** Search box, then a row of muscle-group chips and a row of equipment chips, driven by `useExerciseFilter`. */
export function ExerciseFilters({
  query,
  setQuery,
  group,
  setGroup,
  groups,
  equipment,
  setEquipment,
  equipments,
}: ExerciseFiltersProps) {
  return (
    <View style={styles.container}>
      <View style={styles.search}>
        <TextField
          placeholder="Buscar ejercicio"
          accessibilityLabel="Buscar ejercicio"
          value={query}
          onChangeText={setQuery}
          autoCorrect={false}
          clearButtonMode="while-editing"
          returnKeyType="search"
        />
      </View>
      <ChipRow allLabel="Todos" options={groups} value={group} onChange={setGroup} />
      <ChipRow allLabel="Todo equipo" options={equipments} value={equipment} onChange={setEquipment} />
    </View>
  );
}

/**
 * Horizontally scrolling single-choice chips with an "all" chip first; tapping the selected
 * chip clears it. Hidden when there is nothing to choose from.
 */
function ChipRow({
  allLabel,
  options,
  value,
  onChange,
}: {
  allLabel: string;
  options: string[];
  value: string | null;
  onChange: (value: string | null) => void;
}) {
  if (options.length === 0) return null;
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.chips}>
      <Chip label={allLabel} selected={value === null} onPress={() => onChange(null)} />
      {options.map((option) => (
        <Chip
          key={option}
          label={option}
          selected={value === option}
          onPress={() => onChange(value === option ? null : option)}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.md, paddingBottom: spacing.md },
  search: { paddingHorizontal: spacing.xl },
  chips: { gap: spacing.sm, paddingHorizontal: spacing.xl },
});
