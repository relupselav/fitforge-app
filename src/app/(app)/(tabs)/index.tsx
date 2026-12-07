import { Link, router } from 'expo-router';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { InterruptedSession } from '@/components/interrupted-session';
import { Button } from '@/components/ui/button';
import { HeaderButton } from '@/components/ui/header-button';
import { ListItem } from '@/components/ui/list-item';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/states';
import { TabScreen } from '@/components/ui/tab-screen';
import { Text } from '@/components/ui/text';
import { spacing } from '@/constants/theme';
import { usePlans } from '@/data/plans';
import { useWorkouts } from '@/data/workouts';
import { pluralize } from '@/lib/format';
import { useTheme } from '@/providers/theme-provider';

/** Grouping into plans is offered once there is more than one routine. */
const MIN_ROUTINES_FOR_PLAN = 2;

/** Home tab: every routine, plus the plans that group them. */
export default function RoutinesScreen() {
  const { colors } = useTheme();
  const workouts = useWorkouts();
  const plans = usePlans();

  if (workouts.isPending || plans.isPending) {
    return (
      <TabScreen title="Rutinas">
        <LoadingState />
      </TabScreen>
    );
  }
  if (workouts.isError || plans.isError) {
    return (
      <TabScreen title="Rutinas">
        <ErrorState
          error={workouts.error ?? plans.error}
          onRetry={() => {
            workouts.refetch();
            plans.refetch();
          }}
        />
      </TabScreen>
    );
  }

  if (workouts.data.length === 0) {
    return (
      <TabScreen title="Rutinas">
        <EmptyState
          title="Aún no tienes rutinas"
          message="Crea una rutina con sus ejercicios y empieza a entrenar."
          action={
            <Link href="/workout/new" asChild>
              <Button title="Crear rutina" />
            </Link>
          }
        />
      </TabScreen>
    );
  }

  const refreshing = workouts.isRefetching || plans.isRefetching;
  const refresh = () => {
    workouts.refetch();
    plans.refetch();
  };

  return (
    <TabScreen
      title="Rutinas"
      action={
        <HeaderButton icon="add-circle" accessibilityLabel="Crear rutina" onPress={() => router.push('/workout/new')} />
      }>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.accent} />}>
        <InterruptedSession />

        {plans.data.length > 0 ? (
          <View style={styles.section}>
            <Text variant="label" color="textMuted">
              Planes
            </Text>
            {plans.data.map((plan) => (
              <ListItem
                key={plan.id}
                title={plan.name}
                subtitle={[plan.goal, pluralize(plan.workoutCount, 'rutina', 'rutinas')].filter(Boolean).join(' · ')}
                onPress={() => router.push({ pathname: '/plan/[planId]', params: { planId: plan.id } })}
              />
            ))}
          </View>
        ) : null}

        <View style={styles.section}>
          {plans.data.length > 0 ? (
            <Text variant="label" color="textMuted">
              Todas las rutinas
            </Text>
          ) : null}
          {workouts.data.map((workout) => (
            <ListItem
              key={workout.id}
              title={workout.name}
              subtitle={[
                pluralize(workout.exerciseCount, 'ejercicio', 'ejercicios'),
                workout.plans.map((plan) => plan.name).join(', '),
              ]
                .filter(Boolean)
                .join(' · ')}
              onPress={() => router.push({ pathname: '/workout/[workoutId]', params: { workoutId: workout.id } })}
            />
          ))}
        </View>

        {workouts.data.length >= MIN_ROUTINES_FOR_PLAN ? (
          <Link href="/plan/new" asChild>
            <Button title="Nuevo plan" variant="secondary" />
          </Link>
        ) : null}
      </ScrollView>
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.xl, paddingHorizontal: spacing.xl, paddingBottom: spacing.xl },
  section: { gap: spacing.sm },
});
