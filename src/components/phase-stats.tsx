import { View } from 'react-native';

import { Text } from '@/components/ui/text';
import { radius, spacing } from '@/constants/theme';
import type { CycleDay } from '@/data/cycle';
import { exerciseSetup } from '@/data/exercises';
import type { useLogs } from '@/data/logs';
import { buildCycleModel, phaseOn, PHASES, toISODate, type Phase } from '@/lib/cycle';
import { formatWeight } from '@/lib/format';
import { countsAsLoad, toLoadType } from '@/lib/load';
import { toKg, toWeightUnit } from '@/lib/weight';
import { makeStyles, useTheme } from '@/providers/theme-provider';

type Log = NonNullable<ReturnType<typeof useLogs>['data']>[number];

/** How many of the most-trained exercises get a row. */
const MAIN_LIFTS = 3;

const average = (values: number[]) => (values.length ? values.reduce((sum, v) => sum + v, 0) / values.length : null);

const oneDecimal = (value: number | null) => (value === null ? '—' : String(Math.round(value * 10) / 10));

/**
 * Training by cycle phase: sessions, sets per session, how sessions felt and logged energy in each phase,
 * plus the average top weight on the most-trained exercises. Each session's phase is
 * estimated from the period days marked in the calendar.
 */
export function PhaseStats({ logs, cycleDays }: { logs: Log[]; cycleDays: CycleDay[] }) {
  const { colors } = useTheme();
  const styles = useStyles();
  const model = buildCycleModel(
    cycleDays.filter((d) => d.period).map((d) => d.date),
    toISODate(new Date()),
  );

  if (!model.starts.length) {
    return (
      <View style={styles.card}>
        <Text variant="heading">Por fase del ciclo</Text>
        <Text variant="label" color="textMuted">
          Marca los días de tu periodo en Ciclo para ver cómo cambia tu entrenamiento en cada fase.
        </Text>
      </View>
    );
  }

  const byPhase = new Map<Phase, Log[]>(PHASES.map((p) => [p.key, []]));
  for (const log of logs) {
    const info = phaseOn(model, log.date);
    if (info) byPhase.get(info.phase)!.push(log);
  }
  const energyByPhase = new Map<Phase, number[]>(PHASES.map((p) => [p.key, []]));
  for (const day of cycleDays) {
    const info = day.energy !== null ? phaseOn(model, day.date) : null;
    if (info && day.energy !== null) energyByPhase.get(info.phase)!.push(day.energy);
  }

  // The weighted exercises done in the most sessions.
  const sessionsPerExercise = new Map<
    string,
    { exercise: NonNullable<Log['sets'][number]['exercise']>; count: number }
  >();
  for (const log of logs) {
    const seen = new Set<string>();
    for (const set of log.sets) {
      // Top weight only means something for external weight (not bodyweight or assistance).
      if (!set.exercise || seen.has(set.exercise.id) || !countsAsLoad(toLoadType(set.exercise.load_type))) continue;
      seen.add(set.exercise.id);
      const entry = sessionsPerExercise.get(set.exercise.id) ?? { exercise: set.exercise, count: 0 };
      entry.count++;
      sessionsPerExercise.set(set.exercise.id, entry);
    }
  }
  const mainLifts = [...sessionsPerExercise.values()]
    .sort((a, b) => b.count - a.count)
    .slice(0, MAIN_LIFTS)
    .map(({ exercise }) => exercise);

  /** Average, over the phase's sessions, of the heaviest set of `exerciseId` in kg. */
  const topWeight = (phase: Phase, exerciseId: string) =>
    average(
      byPhase
        .get(phase)!
        .map((log) =>
          Math.max(
            0,
            ...log.sets
              // Two-sided sets only: one-sided weights aren't comparable.
              .filter((s) => s.exercise?.id === exerciseId && !s.unilateral)
              .map((s) => toKg(s.weight ?? 0, toWeightUnit(s.weight_unit))),
          ),
        )
        .filter((kg) => kg > 0),
    );

  return (
    <View style={styles.card}>
      <Text variant="heading">Por fase del ciclo</Text>

      <View style={styles.row}>
        <View style={styles.rowLabel} />
        {PHASES.map((phase) => (
          <View key={phase.key} style={styles.phaseHeader}>
            <View style={[styles.swatch, { backgroundColor: colors[phase.color] }]} />
            <Text variant="caption" numberOfLines={1}>
              {phase.label}
            </Text>
          </View>
        ))}
      </View>

      <StatRow label="Entrenos" values={PHASES.map((p) => String(byPhase.get(p.key)!.length))} />
      <StatRow
        label="Series por entreno"
        values={PHASES.map((p) => oneDecimal(average(byPhase.get(p.key)!.map((log) => log.setCount))))}
      />
      <StatRow
        label="Sensación (1-5)"
        values={PHASES.map((p) =>
          oneDecimal(
            average(
              byPhase
                .get(p.key)!
                .map((log) => log.mood)
                .filter((mood): mood is number => mood !== null),
            ),
          ),
        )}
      />
      <StatRow label="Energía (1-5)" values={PHASES.map((p) => oneDecimal(average(energyByPhase.get(p.key)!)))} />
      {mainLifts.map((exercise) => (
        <StatRow
          key={exercise.id}
          label={exercise.name}
          caption={exerciseSetup(exercise)}
          values={PHASES.map((p) => {
            const kg = topWeight(p.key, exercise.id);
            return kg === null ? '—' : formatWeight(Math.round(kg * 10) / 10);
          })}
        />
      ))}

      <Text variant="caption">
        Peso: media de tu serie más pesada en cada entreno, en kg. Las fases son estimaciones.
      </Text>
    </View>
  );
}

function StatRow({ label, caption, values }: { label: string; caption?: string | null; values: string[] }) {
  const styles = useStyles();
  return (
    <View style={styles.row}>
      <View style={styles.rowLabel}>
        <Text variant="label" numberOfLines={2}>
          {label}
        </Text>
        {caption ? (
          <Text variant="caption" numberOfLines={1}>
            {caption}
          </Text>
        ) : null}
      </View>
      {values.map((value, i) => (
        <Text key={PHASES[i].key} variant="label" style={styles.value}>
          {value}
        </Text>
      ))}
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  card: { gap: spacing.md, padding: spacing.lg, borderRadius: radius.md, backgroundColor: colors.surface },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  rowLabel: { flex: 1.6, gap: 2 },
  phaseHeader: { flex: 1, alignItems: 'center', gap: 2 },
  swatch: { width: 10, height: 10, borderRadius: radius.pill },
  value: { flex: 1, textAlign: 'center', fontVariant: ['tabular-nums'] },
}));
