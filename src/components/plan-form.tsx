import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';

import { BottomBar } from '@/components/ui/bottom-bar';
import { Button } from '@/components/ui/button';
import { ListItem } from '@/components/ui/list-item';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/states';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { spacing } from '@/constants/theme';
import { useSavePlan } from '@/data/plans';
import { useWorkouts } from '@/data/workouts';
import { pluralize } from '@/lib/format';
import { useTheme } from '@/providers/theme-provider';

type PlanFormProps = {
  /** Null when creating a new plan. */
  planId: string | null;
  initialName?: string;
  initialGoal?: string;
  initialWorkoutIds?: string[];
  submitLabel: string;
  onSaved: (planId: string) => void;
};

/** Plan name, description and the routines it groups; shared by create and edit. */
export function PlanForm({
  planId,
  initialName = '',
  initialGoal = '',
  initialWorkoutIds = [],
  submitLabel,
  onSaved,
}: PlanFormProps) {
  const { colors } = useTheme();
  const workouts = useWorkouts();
  const savePlan = useSavePlan();
  const [name, setName] = useState(initialName);
  const [nameError, setNameError] = useState<string | null>(null);
  const [goal, setGoal] = useState(initialGoal);
  const [selectedIds, setSelectedIds] = useState(initialWorkoutIds);

  const toggle = (id: string) =>
    setSelectedIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));

  const handleSave = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setNameError('Ponle un nombre al plan.');
      return;
    }
    setNameError(null);
    savePlan.mutate({ planId, name: trimmed, goal, workoutIds: selectedIds }, { onSuccess: onSaved });
  };

  if (workouts.isPending) return <LoadingState />;
  if (workouts.isError) return <ErrorState error={workouts.error} onRetry={workouts.refetch} />;

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <FlatList
        data={workouts.data}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.fields}>
            <TextField
              label="Nombre"
              placeholder="Ej. Dominadas marzo a diciembre"
              value={name}
              onChangeText={(text) => {
                setName(text);
                if (nameError) setNameError(null);
              }}
              error={nameError}
              autoFocus={!planId}
            />
            <TextField
              label="Descripción (opcional)"
              placeholder="Objetivo, duración o notas del entrenador"
              value={goal}
              onChangeText={setGoal}
              multiline
            />
            <Text variant="label" color="textMuted">
              Rutinas
            </Text>
          </View>
        }
        ListEmptyComponent={<EmptyState title="Sin rutinas" message="Crea rutinas para agruparlas en un plan." />}
        renderItem={({ item }) => {
          const selected = selectedIds.includes(item.id);
          // Other plans the routine is in; selecting it here keeps it in those too.
          const otherPlanNames = item.plans.filter((plan) => plan.id !== planId).map((plan) => plan.name);
          const otherPlans = otherPlanNames.length > 0 ? `También en ${otherPlanNames.join(', ')}` : null;
          return (
            <ListItem
              title={item.name}
              subtitle={[pluralize(item.exerciseCount, 'ejercicio', 'ejercicios'), otherPlans]
                .filter(Boolean)
                .join(' · ')}
              selected={selected}
              onPress={() => toggle(item.id)}
              trailing={
                <Ionicons
                  name={selected ? 'checkbox' : 'square-outline'}
                  size={24}
                  color={selected ? colors.highlight : colors.textMuted}
                />
              }
            />
          );
        }}
      />
      <BottomBar>
        {savePlan.isError ? (
          <Text variant="label" color="danger">
            {savePlan.error.message}
          </Text>
        ) : null}
        <Button title={submitLabel} loading={savePlan.isPending} onPress={handleSave} />
      </BottomBar>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  list: { flexGrow: 1, gap: spacing.sm, padding: spacing.xl },
  fields: { gap: spacing.lg, paddingBottom: spacing.xs },
});
