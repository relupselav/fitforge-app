import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import { ExerciseFilters } from '@/components/exercise-filters';
import { Button } from '@/components/ui/button';
import { ListItem } from '@/components/ui/list-item';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/states';
import { spacing } from '@/constants/theme';
import { exerciseSubtitle, useExerciseFilter, useExercises } from '@/data/exercises';
import { useTheme } from '@/providers/theme-provider';

type ExercisePickerProps = {
  selectedIds: string[];
  onToggle: (exerciseId: string) => void;
  /** Exercises already in the workout; hidden from the list. */
  excludeIds?: string[];
  /** Rendered above the search box, scrolling with the list. */
  header?: ReactNode;
};

/**
 * Multi-select list of the exercise catalogue with search and muscle filters.
 * When nothing matches, offers to create the exercise; it then shows up in the list.
 */
export function ExercisePicker({ selectedIds, onToggle, excludeIds = [], header }: ExercisePickerProps) {
  const { colors } = useTheme();
  const exercises = useExercises();
  const available = exercises.data?.filter((e) => !excludeIds.includes(e.id));
  const filter = useExerciseFilter(available);

  if (exercises.isPending) return <LoadingState />;
  if (exercises.isError) return <ErrorState error={exercises.error} onRetry={exercises.refetch} />;

  return (
    <FlatList
      data={filter.filtered}
      keyExtractor={(item) => item.id}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      ListHeaderComponent={
        <>
          {header}
          <ExerciseFilters {...filter} />
        </>
      }
      contentContainerStyle={styles.content}
      ListEmptyComponent={
        <EmptyState
          title="Sin resultados"
          message="Prueba con otra búsqueda o filtro, o créalo tú."
          action={
            <Button
              title="Crear ejercicio"
              variant="secondary"
              onPress={() =>
                router.push({ pathname: '/exercise/new', params: { name: filter.query.trim() || undefined } })
              }
            />
          }
        />
      }
      renderItem={({ item }) => {
        const selected = selectedIds.includes(item.id);
        return (
          <View style={styles.item}>
            <ListItem
              title={item.name}
              subtitle={exerciseSubtitle(item)}
              selected={selected}
              onPress={() => onToggle(item.id)}
              trailing={
                <Ionicons
                  name={selected ? 'checkbox' : 'square-outline'}
                  size={24}
                  color={selected ? colors.highlight : colors.textMuted}
                />
              }
            />
          </View>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.sm, paddingBottom: spacing.xl },
  item: { paddingHorizontal: spacing.xl },
});
