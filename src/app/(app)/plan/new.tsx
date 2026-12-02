import { router } from 'expo-router';

import { PlanForm } from '@/components/plan-form';

/** Creates a plan that groups existing routines, then opens it. */
export default function NewPlanScreen() {
  return (
    <PlanForm
      planId={null}
      submitLabel="Crear plan"
      onSaved={(planId) => router.replace({ pathname: '/plan/[planId]', params: { planId } })}
    />
  );
}
