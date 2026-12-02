import { Ionicons } from '@expo/vector-icons';
import { useKeepAwake } from 'expo-keep-awake';
import { router, Stack, useLocalSearchParams, useNavigation, usePreventRemove } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { MoodPicker } from '@/components/mood-picker';
import { RestTimer } from '@/components/rest-timer';
import { Collapsible } from '@/components/ui/collapsible';
import { BottomBar } from '@/components/ui/bottom-bar';
import { Button } from '@/components/ui/button';
import { HeaderButton } from '@/components/ui/header-button';
import { ListItem } from '@/components/ui/list-item';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/states';
import { Stepper } from '@/components/ui/stepper';
import { TextField } from '@/components/ui/text-field';
import { Text } from '@/components/ui/text';
import { radius, spacing } from '@/constants/theme';
import { exerciseSetup, useSaveExerciseNote } from '@/data/exercises';
import { useLastWeights, useLogWorkout, useRateLog, type PerformedSet } from '@/data/logs';
import { useWorkout, type WorkoutExerciseItem } from '@/data/workouts';
import { confirm } from '@/lib/confirm';
import {
  formatDuration,
  formatElapsed,
  formatExerciseOrder,
  formatRepRange,
  formatWeight,
  parseRepRange,
} from '@/lib/format';
import { convertWeight, otherWeightUnit, WEIGHT_STEP, type WeightUnit } from '@/lib/weight';
import { makeStyles, useTheme } from '@/providers/theme-provider';

const REST_SECONDS = 120;

/** Called from event handlers only (reads the clock). */
const restDeadline = () => Date.now() + REST_SECONDS * 1000;

type Summary = { logId: string; durationSeconds: number; setCount: number; order: string | null };

/** A routine row whose exercise still exists (rows whose exercise was deleted can't be performed). */
type SessionItem = WorkoutExerciseItem & { exercise: NonNullable<WorkoutExerciseItem['exercise']> };

/** What the reps and weight inputs of one exercise hold. */
type SetInput = { reps: number; weight: number; unit: WeightUnit };

const targetSets = (item: WorkoutExerciseItem) => item.target_sets ?? 3;

/**
 * Live session. A fixed top bar holds the total time, one progress segment per exercise
 * and the rest timer; below, the exercises are a list of cards that expand to log sets.
 * Exercises can be done in any order; the order followed is saved.
 */
export default function SessionScreen() {
  const styles = useStyles();
  useKeepAwake();
  const { workoutId } = useLocalSearchParams<{ workoutId: string }>();
  const navigation = useNavigation();
  const workout = useWorkout(workoutId);
  const logWorkout = useLogWorkout();

  const items = (workout.data?.workout_exercises ?? []).filter((item): item is SessionItem => item.exercise !== null);
  const lastWeights = useLastWeights(items.map((item) => item.exercise.id));

  const [startedAt] = useState(() => Date.now());
  /** Position of the expanded card; null when all are collapsed. Starts on the first exercise. */
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [performed, setPerformed] = useState<PerformedSet[]>([]);
  const [inputs, setInputs] = useState<Record<string, SetInput>>({});
  const [restEndsAt, setRestEndsAt] = useState<number | null>(null);
  const [summary, setSummary] = useState<Summary | null>(null);

  usePreventRemove(performed.length > 0 && summary === null, async ({ data }) => {
    const ok = await confirm('¿Salir sin guardar?', 'Perderás las series registradas en este entrenamiento.', 'Salir');
    if (ok) navigation.dispatch(data.action);
  });

  if (workout.isPending) return <LoadingState />;
  if (workout.isError) return <ErrorState error={workout.error} onRetry={workout.refetch} />;
  if (items.length === 0) return <EmptyState title="Esta rutina no tiene ejercicios" />;

  const setsOf = (item: WorkoutExerciseItem, sets = performed) => sets.filter((s) => s.workoutExerciseId === item.id);
  const allDone = items.every((item) => setsOf(item).length >= targetSets(item));
  const totalTarget = items.reduce((sum, item) => sum + targetSets(item), 0);

  // Starts from the last weight logged for this exercise, in the unit it was logged in.
  const inputFor = (item: SessionItem): SetInput => {
    const last = lastWeights.data?.get(item.exercise.id);
    return (
      inputs[item.id] ?? {
        reps: parseRepRange(item.target_reps).min,
        weight: last?.weight ?? 0,
        unit: last?.unit ?? 'kg',
      }
    );
  };

  const completeSet = (position: number) => {
    const item = items[position];
    const { reps, weight, unit } = inputFor(item);
    const nextPerformed = [
      ...performed,
      {
        workoutExerciseId: item.id,
        exerciseId: item.exercise.id,
        setNumber: setsOf(item).length + 1,
        reps,
        weight,
        weightUnit: unit,
        plannedPosition: position,
      },
    ];
    setPerformed(nextPerformed);

    const finishedExercise = setsOf(item, nextPerformed).length >= targetSets(item);
    const finishedAll = items.every((i) => setsOf(i, nextPerformed).length >= targetSets(i));
    if (finishedExercise && !finishedAll) {
      // Open the next exercise that still has sets left.
      const next = items.findIndex((i, p) => p !== position && setsOf(i, nextPerformed).length < targetSets(i));
      if (next !== -1) setOpenIndex(next);
    }
    setRestEndsAt(finishedAll ? null : restDeadline());
  };

  const undoLastSet = (item: WorkoutExerciseItem) => {
    const last = setsOf(item).at(-1);
    if (last) setPerformed((all) => all.filter((s) => s !== last));
  };

  const finish = () => {
    if (performed.length === 0) {
      router.back();
      return;
    }
    const durationSeconds = Math.round((Date.now() - startedAt) / 1000);
    logWorkout.mutate(
      { workoutId, durationSeconds, sets: performed },
      {
        onSuccess: (logId) =>
          setSummary({
            logId,
            durationSeconds,
            setCount: performed.length,
            order: formatExerciseOrder(performed.map((s) => s.plannedPosition)),
          }),
      },
    );
  };

  if (summary) return <SessionSummary summary={summary} />;

  return (
    <View style={styles.flex}>
      <Stack.Screen
        options={{
          title: workout.data.name,
          headerLeft: () => <HeaderButton icon="close" accessibilityLabel="Cerrar" onPress={() => router.back()} />,
          headerRight: () => (
            <HeaderButton
              title="Terminar"
              accessibilityLabel="Terminar y guardar"
              onPress={finish}
              disabled={logWorkout.isPending}
            />
          ),
        }}
      />

      {/* Fixed above the list, so time, progress and rest stay visible while scrolling. */}
      <View style={styles.topBar}>
        <View style={styles.topBarRow}>
          <Elapsed startedAt={startedAt} />
          <Text variant="label" color="textMuted">
            {performed.length}/{totalTarget} series
          </Text>
        </View>
        <View style={styles.progress}>
          {items.map((item, i) => (
            <ProgressSegment
              key={item.id}
              label={[`${i + 1}. ${item.exercise.name}`, exerciseSetup(item.exercise)].filter(Boolean).join(', ')}
              progress={Math.min(1, setsOf(item).length / targetSets(item))}
              current={i === openIndex}
              onPress={() => setOpenIndex(i)}
            />
          ))}
        </View>
        {restEndsAt ? (
          <RestTimer
            endsAt={restEndsAt}
            onExtend={(s) => setRestEndsAt(restEndsAt + s * 1000)}
            onDone={() => setRestEndsAt(null)}
          />
        ) : null}
      </View>

      <ScrollView contentContainerStyle={styles.list} keyboardShouldPersistTaps="handled">
        {items.map((item, i) => (
          <ExerciseCard
            key={item.id}
            item={item}
            open={i === openIndex}
            onToggle={() => setOpenIndex(i === openIndex ? null : i)}
            sets={setsOf(item)}
            input={inputFor(item)}
            onInputChange={(patch) => setInputs((all) => ({ ...all, [item.id]: { ...inputFor(item), ...patch } }))}
            onComplete={() => completeSet(i)}
            onUndo={() => undoLastSet(item)}
          />
        ))}

        {logWorkout.isError ? (
          <Text variant="label" color="danger">
            No se pudo guardar: {logWorkout.error.message}
          </Text>
        ) : null}
      </ScrollView>

      {allDone ? (
        <BottomBar>
          <Button title="Terminar entreno" onPress={finish} loading={logWorkout.isPending} />
        </BottomBar>
      ) : null}
    </View>
  );
}

/**
 * One exercise of the session: a card like the routine list, showing sets done and the
 * target. The arrow expands it to the reps and weight inputs, logged sets, the button that
 * completes the next set and the exercise's note.
 */
function ExerciseCard({
  item,
  open,
  onToggle,
  sets,
  input,
  onInputChange,
  onComplete,
  onUndo,
}: {
  item: SessionItem;
  open: boolean;
  onToggle: () => void;
  sets: PerformedSet[];
  input: SetInput;
  onInputChange: (patch: Partial<SetInput>) => void;
  onComplete: () => void;
  onUndo: () => void;
}) {
  const { colors } = useTheme();
  const styles = useStyles();
  const target = targetSets(item);
  const done = sets.length >= target;
  const subtitle = [
    exerciseSetup(item.exercise),
    `${Math.min(sets.length, target)}/${target} series`,
    `${formatRepRange(parseRepRange(item.target_reps))} reps`,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <ListItem
      title={item.exercise.name}
      subtitle={subtitle}
      selected={open}
      expanded={open}
      onPress={onToggle}
      accessibilityHint={open ? 'Oculta las series' : 'Muestra las series para registrarlas'}
      trailing={
        <View style={styles.trailing}>
          {done ? (
            <Ionicons name="checkmark-circle" size={20} color={colors.accent} accessibilityLabel="Completado" />
          ) : null}
          <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={20} color={colors.textMuted} />
        </View>
      }>
      <Collapsible expanded={open}>
        <View style={styles.cardBody}>
          <View style={styles.inputs}>
            <Stepper label="Reps" value={input.reps} min={0} max={100} onChange={(reps) => onInputChange({ reps })} />
            <Stepper
              label="Peso"
              value={input.weight}
              step={WEIGHT_STEP[input.unit]}
              min={0}
              max={1000}
              onChange={(weight) => onInputChange({ weight })}
              accessory={
                <UnitToggle
                  unit={input.unit}
                  onToggle={() => {
                    const unit = otherWeightUnit(input.unit);
                    onInputChange({ unit, weight: convertWeight(input.weight, input.unit, unit) });
                  }}
                />
              }
            />
          </View>

          {sets.length ? (
            <View style={styles.logged}>
              {sets.map((s) => (
                <Text key={s.setNumber} variant="label" color="textMuted">
                  Serie {s.setNumber} · {s.reps} reps × {formatWeight(s.weight, s.weightUnit)}
                </Text>
              ))}
            </View>
          ) : null}

          <View style={styles.cardActions}>
            {sets.length ? <Button title="Deshacer" variant="ghost" onPress={onUndo} style={styles.undo} /> : null}
            <Button
              title={done ? 'Serie extra' : `Completar serie ${sets.length + 1}`}
              variant={done ? 'secondary' : 'primary'}
              onPress={onComplete}
              style={styles.complete}
            />
          </View>

          <SetupNote exerciseId={item.exercise.id} note={item.exercise.note} />
        </View>
      </Collapsible>
    </ListItem>
  );
}

/** Labelled summary number. */
function Stat({ label, value }: { label: string; value: string }) {
  const styles = useStyles();
  return (
    <View style={styles.stat}>
      <Text variant="caption">{label}</Text>
      <Text variant="heading">{value}</Text>
    </View>
  );
}

/**
 * After saving: duration, sets and order, then a face for how it felt and an optional
 * comment. Both are optional; "Listo" saves them on the session (if any) and closes.
 */
function SessionSummary({ summary }: { summary: Summary }) {
  const { colors } = useTheme();
  const styles = useStyles();
  const rateLog = useRateLog();
  const [mood, setMood] = useState<number | null>(null);
  const [notes, setNotes] = useState('');

  const done = () => {
    if (mood === null && !notes.trim()) {
      router.back();
      return;
    }
    rateLog.mutate({ logId: summary.logId, mood, notes }, { onSuccess: () => router.back() });
  };

  return (
    <View style={styles.flex}>
      <Stack.Screen options={{ title: '', headerLeft: () => null, headerRight: () => null }} />
      <ScrollView contentContainerStyle={styles.summary} keyboardShouldPersistTaps="handled">
        <Ionicons name="checkmark-circle" size={72} color={colors.accent} />
        <Text variant="title" style={styles.center}>
          ¡Rutina completada!
        </Text>
        <View style={styles.stats}>
          <Stat label="Duración" value={formatDuration(summary.durationSeconds)} />
          <Stat label="Series" value={String(summary.setCount)} />
        </View>
        {summary.order ? (
          <Text variant="body" color="textMuted">
            Orden: {summary.order}
          </Text>
        ) : null}

        <View style={styles.feedback}>
          <Text variant="heading" style={styles.center}>
            ¿Cómo te sentiste?
          </Text>
          <MoodPicker value={mood} onChange={setMood} />
          <TextField
            placeholder="Comentario (opcional)"
            accessibilityLabel="Comentario sobre el entreno"
            value={notes}
            onChangeText={setNotes}
            multiline
          />
          {rateLog.isError ? (
            <Text variant="label" color="danger">
              No se pudo guardar: {rateLog.error.message}
            </Text>
          ) : null}
        </View>
      </ScrollView>
      <BottomBar>
        <Button title="Listo" onPress={done} loading={rateLog.isPending} />
      </BottomBar>
    </View>
  );
}

/**
 * The exercise's note (seat height, polea A/B, grip…): shown every session, editable in place.
 * Saved as soon as it's confirmed, independent of the session.
 */
function SetupNote({ exerciseId, note }: { exerciseId: string; note: string | null }) {
  const { colors } = useTheme();
  const styles = useStyles();
  const saveNote = useSaveExerciseNote(exerciseId);
  const [draft, setDraft] = useState<string | null>(null);

  if (draft !== null) {
    return (
      <View style={styles.note}>
        <TextField
          label="Nota del ejercicio"
          placeholder="Altura del asiento, polea, agarre…"
          value={draft}
          onChangeText={setDraft}
          autoFocus
          multiline
        />
        {saveNote.isError ? (
          <Text variant="label" color="danger">
            No se pudo guardar: {saveNote.error.message}
          </Text>
        ) : null}
        <View style={styles.cardActions}>
          <Button title="Cancelar" variant="ghost" onPress={() => setDraft(null)} style={styles.undo} />
          <Button
            title="Guardar nota"
            variant="secondary"
            loading={saveNote.isPending}
            onPress={() => saveNote.mutate(draft, { onSuccess: () => setDraft(null) })}
            style={styles.complete}
          />
        </View>
      </View>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={note ? `Nota: ${note}. Editar` : 'Añadir nota'}
      onPress={() => setDraft(note ?? '')}
      style={({ pressed }) => [styles.noteRow, pressed && { opacity: 0.6 }]}>
      <Ionicons name="bookmark-outline" size={16} color={colors.highlight} />
      <Text variant="label" color={note ? 'text' : 'textMuted'} style={styles.flex}>
        {note ?? 'Añadir nota'}
      </Text>
      <Ionicons name="create-outline" size={16} color={colors.textMuted} />
    </Pressable>
  );
}

/** Total session time, updated every second. */
function Elapsed({ startedAt }: { startedAt: number }) {
  const { colors } = useTheme();
  const styles = useStyles();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const elapsed = formatElapsed((now - startedAt) / 1000);
  return (
    <View style={styles.elapsed} accessibilityLabel={`Tiempo total: ${elapsed}`}>
      <Ionicons name="time-outline" size={16} color={colors.textMuted} />
      <Text variant="label" style={styles.elapsedText}>
        {elapsed}
      </Text>
    </View>
  );
}

/** kg ⇄ lb button inside the weight stepper, sized like its − / + buttons; tapping converts the weight. */
function UnitToggle({ unit, onToggle }: { unit: WeightUnit; onToggle: () => void }) {
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Unidad: ${unit}. Cambiar a ${otherWeightUnit(unit)}`}
      onPress={onToggle}
      style={({ pressed }) => [styles.unitToggle, pressed && { opacity: 0.6 }]}>
      <Text variant="label" color="highlight" style={styles.unitToggleText}>
        {unit}
      </Text>
    </Pressable>
  );
}

/** One exercise in the top progress bar: fills as its sets are done; tap to open its card. */
function ProgressSegment({
  label,
  progress,
  current,
  onPress,
}: {
  /** Read by screen readers; the bar itself is too thin for text. */
  label: string;
  progress: number;
  current: boolean;
  onPress: () => void;
}) {
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: current }}
      hitSlop={{ top: 12, bottom: 12 }}
      onPress={onPress}
      style={[styles.segment, current && styles.segmentCurrent]}>
      <View style={[styles.segmentFill, { width: `${progress * 100}%` }]} />
    </Pressable>
  );
}

const useStyles = makeStyles((colors) => ({
  flex: { flex: 1 },
  center: { textAlign: 'center' },
  topBar: {
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  topBarRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  elapsed: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  elapsedText: { fontWeight: '600', fontVariant: ['tabular-nums'] },
  progress: { flexDirection: 'row', gap: spacing.xs },
  segment: {
    flex: 1,
    height: 10,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: 'transparent',
    backgroundColor: colors.surfaceRaised,
    overflow: 'hidden',
  },
  segmentCurrent: { borderColor: colors.highlight },
  segmentFill: { position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: colors.accent },
  list: { gap: spacing.md, padding: spacing.xl },
  trailing: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  cardBody: { gap: spacing.lg, paddingBottom: spacing.lg },
  stats: { flexDirection: 'row', gap: spacing.md },
  stat: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  // Stacked: side by side, the two steppers don't fit on a phone.
  inputs: { gap: spacing.md },
  // Same size and shape as the stepper's − / + buttons, outlined in purple.
  unitToggle: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.highlight,
    backgroundColor: colors.surfaceRaised,
  },
  unitToggleText: { fontWeight: '600' },
  logged: { gap: spacing.xs },
  note: { gap: spacing.sm },
  noteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceRaised,
  },
  cardActions: { flexDirection: 'row', gap: spacing.md },
  undo: { flex: 1 },
  complete: { flex: 2 },
  summary: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.xl, padding: spacing.xl },
  feedback: { alignSelf: 'stretch', gap: spacing.md },
}));
