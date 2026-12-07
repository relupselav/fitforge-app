import { Stack, useLocalSearchParams } from 'expo-router';
import { ScrollView, View } from 'react-native';

import { MoodIcon } from '@/components/mood-picker';
import { ErrorState, LoadingState } from '@/components/ui/states';
import { Text } from '@/components/ui/text';
import { moodOf } from '@/constants/moods';
import { radius, spacing } from '@/constants/theme';
import { exerciseSetup } from '@/data/exercises';
import { useLog } from '@/data/logs';
import { formatDate, formatDuration, formatExerciseOrder } from '@/lib/format';
import { formatSet, toLoadType, type LoadType } from '@/lib/load';
import { toWeightUnit } from '@/lib/weight';
import { makeStyles } from '@/providers/theme-provider';

/** A logged session: its date, duration, how it felt, the order the exercises were done in, and their sets. */
export default function LogScreen() {
  const styles = useStyles();
  const { logId } = useLocalSearchParams<{ logId: string }>();
  const log = useLog(logId);

  if (log.isPending) return <LoadingState />;
  if (log.isError) return <ErrorState error={log.error} onRetry={log.refetch} />;

  // Group sets by exercise, one-sided apart from two-sided, keeping the order they were done in.
  const groups = new Map<
    string,
    {
      name: string;
      setup: string | null;
      loadType: LoadType;
      plannedPosition: number | null;
      sets: typeof log.data.sets;
    }
  >();
  for (const set of log.data.sets) {
    const key = `${set.exercise?.id ?? 'unknown'}:${set.unilateral}`;
    const group = groups.get(key) ?? {
      name: set.exercise?.name ?? 'Ejercicio eliminado',
      setup:
        [set.exercise ? exerciseSetup(set.exercise) : null, set.unilateral ? 'Unilateral' : null]
          .filter(Boolean)
          .join(' · ') || null,
      loadType: toLoadType(set.exercise?.load_type),
      plannedPosition: set.planned_position,
      sets: [],
    };
    group.sets.push(set);
    groups.set(key, group);
  }
  const mood = moodOf(log.data.mood);
  const order = formatExerciseOrder(log.data.sets.map((s) => s.planned_position));

  return (
    <>
      <Stack.Screen options={{ title: log.data.workout?.name ?? 'Entreno' }} />
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.content}>
        <Text variant="body" color="textMuted">
          {[formatDate(log.data.date), log.data.duration_seconds ? formatDuration(log.data.duration_seconds) : null]
            .filter(Boolean)
            .join(' · ')}
        </Text>
        {mood || log.data.notes ? (
          <View style={styles.card}>
            {mood ? (
              <View style={styles.mood}>
                <MoodIcon value={log.data.mood} size={28} />
                <Text variant="body">{mood.label}</Text>
              </View>
            ) : null}
            {log.data.notes ? (
              <Text variant="label" color="textMuted" style={styles.comment}>
                “{log.data.notes}”
              </Text>
            ) : null}
          </View>
        ) : null}
        {order ? (
          <Text variant="body" color="textMuted">
            Orden: {order}
          </Text>
        ) : null}
        {[...groups.entries()].map(([key, group]) => (
          <View key={key} style={styles.card}>
            <Text variant="body" style={styles.name}>
              {group.plannedPosition !== null ? `${group.plannedPosition + 1}. ` : ''}
              {group.name}
            </Text>
            {/* Names repeat across equipment and variant (e.g. Jalón al pecho · Polea · Agarre supino). */}
            {group.setup ? <Text variant="caption">{group.setup}</Text> : null}
            {group.sets.map((set) => (
              <Text key={set.id} variant="label" color="textMuted">
                Serie {set.set_number} ·{' '}
                {formatSet(set.reps ?? 0, set.weight, toWeightUnit(set.weight_unit), group.loadType)}
              </Text>
            ))}
          </View>
        ))}
      </ScrollView>
    </>
  );
}

const useStyles = makeStyles((colors) => ({
  content: { gap: spacing.md, padding: spacing.xl },
  card: { gap: spacing.xs, padding: spacing.lg, borderRadius: radius.md, backgroundColor: colors.surface },
  name: { fontWeight: '600', marginBottom: spacing.xs },
  comment: { fontStyle: 'italic' },
  mood: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
}));
