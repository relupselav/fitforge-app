import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import { ExerciseFilters } from '@/components/exercise-filters';
import { Button } from '@/components/ui/button';
import { Collapsible } from '@/components/ui/collapsible';
import { HeaderButton } from '@/components/ui/header-button';
import { ListItem } from '@/components/ui/list-item';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/states';
import { TabScreen } from '@/components/ui/tab-screen';
import { Text } from '@/components/ui/text';
import { colors, spacing } from '@/constants/theme';
import { exerciseSubtitle, useExerciseFilter, useExercises } from '@/data/exercises';

/**
 * Searchable, filterable exercise catalogue plus the user's own exercises. Tapping a card expands
 * it to show the description and personal note, with a link to personalize it.
 */
export default function ExercisesScreen() {
  const exercises = useExercises();
  const filter = useExerciseFilter(exercises.data);
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <TabScreen
      title="Ejercicios"
      action={
        <HeaderButton
          icon="add-circle"
          accessibilityLabel="Crear ejercicio"
          onPress={() => router.push('/exercise/new')}
        />
      }>
      {exercises.isPending ? (
        <LoadingState />
      ) : exercises.isError ? (
        <ErrorState error={exercises.error} onRetry={exercises.refetch} />
      ) : (
        <FlatList
          data={filter.filtered}
          keyExtractor={(item) => item.id}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          ListHeaderComponent={<ExerciseFilters {...filter} />}
          contentContainerStyle={styles.list}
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
            const open = openId === item.id;
            return (
              <View style={styles.item}>
                <ListItem
                  title={item.name}
                  subtitle={exerciseSubtitle(item)}
                  expanded={open}
                  onPress={() => setOpenId(open ? null : item.id)}
                  accessibilityHint="Muestra la descripción y tu nota"
                  trailing={
                    <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={20} color={colors.textMuted} />
                  }>
                  <Collapsible expanded={open}>
                    <View style={styles.details}>
                      {item.description ? (
                        <Text variant="label" color="textMuted">
                          {item.description}
                        </Text>
                      ) : null}
                      {item.note ? <Text variant="label">Nota: {item.note}</Text> : null}
                      <Button
                        title={item.isCustom ? 'Editar' : 'Personalizar'}
                        variant="secondary"
                        onPress={() =>
                          router.push({ pathname: '/exercise/[exerciseId]', params: { exerciseId: item.id } })
                        }
                      />
                    </View>
                  </Collapsible>
                </ListItem>
              </View>
            );
          }}
        />
      )}
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  list: { flexGrow: 1, gap: spacing.sm, paddingBottom: spacing.xl },
  item: { paddingHorizontal: spacing.xl },
  details: { gap: spacing.md, paddingBottom: spacing.lg },
});
