import { router, useLocalSearchParams } from 'expo-router';

import { PlanForm } from '@/components/plan-form';
import { ErrorState, LoadingState } from '@/components/ui/states';
import { usePlan } from '@/data/plans';

/** Edits a plan's name, description and routines. */
export default function EditPlanScreen() {
  const { planId } = useLocalSearchParams<{ planId: string }>();
  const plan = usePlan(planId);

  if (plan.isPending) return <LoadingState />;
  if (plan.isError) return <ErrorState error={plan.error} onRetry={plan.refetch} />;

  return (
    <PlanForm
      planId={planId}
      initialName={plan.data.name}
      initialGoal={plan.data.goal ?? ''}
      initialWorkoutIds={plan.data.workouts.map((w) => w.id)}
      submitLabel="Guardar"
      onSaved={() => router.back()}
    />
  );
}
