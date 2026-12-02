import { ScrollView, StyleSheet, View } from 'react-native';

import { Chip } from '@/components/ui/chip';
import { TextField } from '@/components/ui/text-field';
import { spacing } from '@/constants/theme';
import type { useExerciseFilter } from '@/data/exercises';

type ExerciseFiltersProps = Pick<
  ReturnType<typeof useExerciseFilter>,
  'query' | 'setQuery' | 'group' | 'setGroup' | 'groups'
>;

/** Search box and muscle-group chips, driven by the state from `useExerciseFilter`. */
export function ExerciseFilters({ query, setQuery, group, setGroup, groups }: ExerciseFiltersProps) {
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
      {groups.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.chips}>
          <Chip label="Todos" selected={group === null} onPress={() => setGroup(null)} />
          {groups.map((g) => (
            <Chip key={g} label={g} selected={group === g} onPress={() => setGroup(group === g ? null : g)} />
          ))}
        </ScrollView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.md, paddingBottom: spacing.md },
  search: { paddingHorizontal: spacing.xl },
  chips: { gap: spacing.sm, paddingHorizontal: spacing.xl },
});
