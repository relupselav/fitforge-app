import { router, Stack, useLocalSearchParams } from 'expo-router';
import { FlatList, StyleSheet, View } from 'react-native';

import { HeaderButton } from '@/components/ui/header-button';
import { ListItem } from '@/components/ui/list-item';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/states';
import { Text } from '@/components/ui/text';
import { spacing } from '@/constants/theme';
import { useDeletePlan, usePlan } from '@/data/plans';
import { confirm } from '@/lib/confirm';
import { pluralize } from '@/lib/format';

/** A plan's description and the routines it groups. */
export default function PlanScreen() {
  const { planId } = useLocalSearchParams<{ planId: string }>();
  const plan = usePlan(planId);
  const deletePlan = useDeletePlan();

  const handleDelete = async () => {
    const ok = await confirm('Eliminar plan', 'Se eliminará el plan. Sus rutinas y tu historial se conservan.');
    if (!ok) return;
    deletePlan.mutate(planId, { onSuccess: () => router.back() });
  };

  if (plan.isPending) return <LoadingState />;
  if (plan.isError) return <ErrorState error={plan.error} onRetry={plan.refetch} />;

  return (
    <View style={styles.flex}>
      <Stack.Screen
        options={{
          title: plan.data.name,
          headerRight: () => (
            <View style={styles.headerActions}>
              <HeaderButton
                icon="create-outline"
                accessibilityLabel="Editar plan"
                onPress={() => router.push({ pathname: '/plan/[planId]/edit', params: { planId } })}
              />
              <HeaderButton
                icon="trash-outline"
                accessibilityLabel="Eliminar plan"
                onPress={handleDelete}
                disabled={deletePlan.isPending}
              />
            </View>
          ),
        }}
      />
      <FlatList
        data={plan.data.workouts}
        keyExtractor={(w) => w.id}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          plan.data.goal ? (
            <Text variant="body" color="textMuted">
              {plan.data.goal}
            </Text>
          ) : undefined
        }
        ListEmptyComponent={<EmptyState title="Sin rutinas" message="Edita el plan para elegir sus rutinas." />}
        renderItem={({ item }) => (
          <ListItem
            title={item.name}
            subtitle={pluralize(item.exerciseCount, 'ejercicio', 'ejercicios')}
            onPress={() => router.push({ pathname: '/workout/[workoutId]', params: { workoutId: item.id } })}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  list: { flexGrow: 1, gap: spacing.sm, padding: spacing.xl },
  headerActions: { flexDirection: 'row', gap: spacing.lg },
});
