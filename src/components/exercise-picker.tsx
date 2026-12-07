import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState, type ReactNode } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import { ExerciseFilters } from '@/components/exercise-filters';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { Collapsible } from '@/components/ui/collapsible';
import { ListItem } from '@/components/ui/list-item';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/states';
import { spacing } from '@/constants/theme';
import {
  exerciseSetup,
  exerciseSubtitle,
  useExerciseFilter,
  useExercises,
  type Exercise,
} from '@/data/exercises';
import { useTheme } from '@/providers/theme-provider';

type ExercisePickerProps = {
  selectedIds: string[];
  onToggle: (exerciseId: string) => void;
  /** Exercises already in the workout; hidden from the list. */
  excludeIds?: string[];
  /** Rendered above the search box, scrolling with the list. */
  header?: ReactNode;
};

/** Catalogue rows that share a name (variants of one exercise), shown as a single card. */
type ExerciseGroup = { name: string; variants: Exercise[] };

/** Groups exercises by name, keeping the catalogue's order of first appearance. */
function groupByName(exercises: Exercise[]): ExerciseGroup[] {
  const groups = new Map<string, ExerciseGroup>();
  for (const exercise of exercises) {
    const group = groups.get(exercise.name);
    if (group) group.variants.push(exercise);
    else groups.set(exercise.name, { name: exercise.name, variants: [exercise] });
  }
  return [...groups.values()];
}

/**
 * Multi-select list of the exercise catalogue with search, muscle-group and equipment filters.
 * Variants of the same exercise (same name, different equipment or grip) share one card
 * that expands into a chip per variant. When nothing matches, offers to create the exercise.
 */
export function ExercisePicker({ selectedIds, onToggle, excludeIds = [], header }: ExercisePickerProps) {
  const exercises = useExercises();
  const available = exercises.data?.filter((e) => !excludeIds.includes(e.id));
  const filter = useExerciseFilter(available);
  const groups = useMemo(() => groupByName(filter.filtered), [filter.filtered]);
  const [expandedName, setExpandedName] = useState<string | null>(null);

  if (exercises.isPending) return <LoadingState />;
  if (exercises.isError) return <ErrorState error={exercises.error} onRetry={exercises.refetch} />;

  return (
    <FlatList
      data={groups}
      keyExtractor={(group) => group.name}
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
      renderItem={({ item }) => (
        <View style={styles.item}>
          {item.variants.length === 1 ? (
            <SingleExerciseRow
              exercise={item.variants[0]}
              selected={selectedIds.includes(item.variants[0].id)}
              onToggle={onToggle}
            />
          ) : (
            <VariantGroupRow
              group={item}
              selectedIds={selectedIds}
              onToggle={onToggle}
              expanded={expandedName === item.name}
              onExpand={() => setExpandedName((current) => (current === item.name ? null : item.name))}
            />
          )}
        </View>
      )}
    />
  );
}

/** An exercise without variants: tapping the card selects it. */
function SingleExerciseRow({
  exercise,
  selected,
  onToggle,
}: {
  exercise: Exercise;
  selected: boolean;
  onToggle: (exerciseId: string) => void;
}) {
  const { colors } = useTheme();
  return (
    <ListItem
      title={exercise.name}
      subtitle={exerciseSubtitle(exercise)}
      selected={selected}
      onPress={() => onToggle(exercise.id)}
      trailing={
        <Ionicons
          name={selected ? 'checkbox' : 'square-outline'}
          size={24}
          color={selected ? colors.highlight : colors.textMuted}
        />
      }
    />
  );
}

/** An exercise with variants: tapping the card reveals one chip per variant to select. */
function VariantGroupRow({
  group,
  selectedIds,
  onToggle,
  expanded,
  onExpand,
}: {
  group: ExerciseGroup;
  selectedIds: string[];
  onToggle: (exerciseId: string) => void;
  expanded: boolean;
  onExpand: () => void;
}) {
  const { colors } = useTheme();
  const selectedCount = group.variants.filter((v) => selectedIds.includes(v.id)).length;
  const muscleGroups = [...new Set(group.variants.map((v) => v.muscle_group).filter(Boolean))];
  const summary = selectedCount > 0 ? `${selectedCount} elegida${selectedCount > 1 ? 's' : ''}` : null;

  return (
    <ListItem
      title={group.name}
      subtitle={[...muscleGroups, `${group.variants.length} variantes`, summary].filter(Boolean).join(' · ')}
      selected={selectedCount > 0}
      expanded={expanded}
      onPress={onExpand}
      accessibilityHint="Muestra las variantes para elegir"
      trailing={
        <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={20} color={colors.textMuted} />
      }>
      <Collapsible expanded={expanded}>
        <View style={styles.variants}>
          {group.variants.map((variant) => (
            <Chip
              key={variant.id}
              label={[exerciseSetup(variant) ?? 'Estándar', variant.isCustom ? 'Personal' : null]
                .filter(Boolean)
                .join(' · ')}
              selected={selectedIds.includes(variant.id)}
              onPress={() => onToggle(variant.id)}
            />
          ))}
        </View>
      </Collapsible>
    </ListItem>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.sm, paddingBottom: spacing.xl },
  item: { paddingHorizontal: spacing.xl },
  variants: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, paddingBottom: spacing.lg },
});
