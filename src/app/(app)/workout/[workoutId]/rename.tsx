import { router, useLocalSearchParams } from 'expo-router';

import { ErrorState, LoadingState } from '@/components/ui/states';
import { WorkoutNameForm } from '@/components/workout-name-form';
import { useRenameWorkout, useWorkout } from '@/data/workouts';

/** Renames an existing workout. */
export default function RenameWorkoutScreen() {
  const { workoutId } = useLocalSearchParams<{ workoutId: string }>();
  const workout = useWorkout(workoutId);
  const renameWorkout = useRenameWorkout(workoutId);

  if (workout.isPending) return <LoadingState />;
  if (workout.isError) return <ErrorState error={workout.error} onRetry={workout.refetch} />;

  return (
    <WorkoutNameForm
      initialName={workout.data.name}
      submitLabel="Guardar"
      submitting={renameWorkout.isPending}
      error={renameWorkout.error}
      onSubmit={(name) => renameWorkout.mutate(name, { onSuccess: () => router.back() })}
    />
  );
}
