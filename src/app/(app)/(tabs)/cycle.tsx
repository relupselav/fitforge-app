import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { MoodIcon } from '@/components/mood-picker';
import { Chip } from '@/components/ui/chip';
import { ListItem } from '@/components/ui/list-item';
import { ErrorState, LoadingState } from '@/components/ui/states';
import { TabScreen } from '@/components/ui/tab-screen';
import { Text } from '@/components/ui/text';
import { radius, spacing } from '@/constants/theme';
import { useCycleDays, useSaveCycleDay, type CycleDay } from '@/data/cycle';
import { useLogs } from '@/data/logs';
import {
  buildCycleModel,
  phaseColor,
  phaseLabel,
  phaseOn,
  PHASES,
  SYMPTOMS,
  toISODate,
  type CycleModel,
} from '@/lib/cycle';
import { formatDuration, pluralize } from '@/lib/format';
import { makeStyles, useTheme } from '@/providers/theme-provider';

const WEEKDAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const ENERGY_LEVELS = [1, 2, 3, 4, 5];
/** Hex alpha suffix for phase tints behind day numbers. */
const TINT = '33';

const monthFormatter = new Intl.DateTimeFormat('es', { month: 'long', year: 'numeric' });
const dayFormatter = new Intl.DateTimeFormat('es', { weekday: 'long', day: 'numeric', month: 'long' });

const parseLocal = (iso: string) => new Date(`${iso}T00:00:00`);
const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/**
 * Cycle calendar: days tinted by estimated phase, marked period days, a dot on training days.
 * Tapping a day shows its phase and sessions, and logs period, energy and symptoms for it.
 */
export default function CycleScreen() {
  const styles = useStyles();
  const cycleDays = useCycleDays();
  const logs = useLogs();
  const today = toISODate(new Date());
  const [selected, setSelected] = useState(today);
  // First day of the month on screen.
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const model = useMemo(
    () =>
      buildCycleModel(
        (cycleDays.data ?? []).filter((d) => d.period).map((d) => d.date),
        today,
      ),
    [cycleDays.data, today],
  );
  const trainingDates = useMemo(() => new Set((logs.data ?? []).map((log) => log.date)), [logs.data]);

  if (cycleDays.isPending) {
    return (
      <TabScreen title="Ciclo">
        <LoadingState />
      </TabScreen>
    );
  }
  if (cycleDays.isError) {
    return (
      <TabScreen title="Ciclo">
        <ErrorState error={cycleDays.error} onRetry={cycleDays.refetch} />
      </TabScreen>
    );
  }

  const day = cycleDays.data.find((d) => d.date === selected) ?? {
    date: selected,
    period: false,
    energy: null,
    symptoms: [],
  };

  return (
    <TabScreen title="Ciclo">
      <ScrollView contentContainerStyle={styles.content}>
        <MonthCalendar
          month={month}
          onMonthChange={setMonth}
          model={model}
          trainingDates={trainingDates}
          selected={selected}
          onSelect={setSelected}
        />
        <Legend />
        {model.starts.length ? (
          <Text variant="caption">
            Ciclo medio: {model.cycleLength} días · Periodo: {model.periodLength} días. Las fases son estimaciones.
          </Text>
        ) : (
          <Text variant="label" color="textMuted">
            Marca los días de tu periodo y la app estimará tus fases y el próximo periodo.
          </Text>
        )}
        <DayPanel day={day} model={model} logs={(logs.data ?? []).filter((log) => log.date === selected)} />
      </ScrollView>
    </TabScreen>
  );
}

/** Month grid starting on Monday, with month navigation. */
function MonthCalendar({
  month,
  onMonthChange,
  model,
  trainingDates,
  selected,
  onSelect,
}: {
  month: Date;
  onMonthChange: (month: Date) => void;
  model: CycleModel;
  trainingDates: Set<string>;
  selected: string;
  onSelect: (date: string) => void;
}) {
  const styles = useStyles();
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  // Monday = 0 … Sunday = 6.
  const leadingBlanks = (month.getDay() + 6) % 7;
  const cells: (string | null)[] = [
    ...Array.from({ length: leadingBlanks }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => toISODate(new Date(year, monthIndex, i + 1))),
  ];
  while (cells.length % 7) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));

  const shift = (months: number) => onMonthChange(new Date(year, monthIndex + months, 1));

  return (
    <View style={styles.calendar}>
      <View style={styles.monthHeader}>
        <MonthArrow icon="chevron-back" label="Mes anterior" onPress={() => shift(-1)} />
        <Text variant="heading" accessibilityRole="header">
          {capitalize(monthFormatter.format(month))}
        </Text>
        <MonthArrow icon="chevron-forward" label="Mes siguiente" onPress={() => shift(1)} />
      </View>
      <View style={styles.week}>
        {WEEKDAYS.map((weekday) => (
          <Text key={weekday} variant="caption" style={styles.weekday}>
            {weekday}
          </Text>
        ))}
      </View>
      {weeks.map((week, w) => (
        <View key={w} style={styles.week}>
          {week.map((date, d) =>
            date ? (
              <DayCell
                key={date}
                date={date}
                model={model}
                trained={trainingDates.has(date)}
                selected={date === selected}
                onPress={() => onSelect(date)}
              />
            ) : (
              <View key={`blank-${d}`} style={styles.cell} />
            ),
          )}
        </View>
      ))}
    </View>
  );
}

function MonthArrow({
  icon,
  label,
  onPress,
}: {
  icon: 'chevron-back' | 'chevron-forward';
  label: string;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} hitSlop={12} onPress={onPress}>
      <Ionicons name={icon} size={22} color={colors.text} />
    </Pressable>
  );
}

/**
 * One day: a marked period day is filled pink, other days are tinted by phase (a predicted
 * period gets a dashed outline), a dot in the text color marks a training day: neutral, so it
 * never matches a phase color in any palette.
 */
function DayCell({
  date,
  model,
  trained,
  selected,
  onPress,
}: {
  date: string;
  model: CycleModel;
  trained: boolean;
  selected: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const styles = useStyles();
  const info = phaseOn(model, date);
  const period = model.periodDays.has(date);
  const isToday = date === model.today;
  const color = info ? colors[phaseColor(info.phase)] : null;
  const predictedPeriod = info?.predicted && info.phase === 'menstrual';

  const label = [
    dayFormatter.format(parseLocal(date)),
    period ? 'periodo' : info ? `${phaseLabel(info.phase)}${info.predicted ? ' (estimado)' : ''}` : null,
    trained ? 'entrenaste' : null,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={styles.cell}>
      <View
        style={[
          styles.dayCircle,
          color && !period && !predictedPeriod && { backgroundColor: color + TINT },
          period && { backgroundColor: colors.phaseMenstrual },
          predictedPeriod && { borderColor: colors.phaseMenstrual, borderStyle: 'dashed' },
          selected && styles.daySelected,
        ]}>
        <Text
          variant="label"
          color={period ? 'onPhase' : isToday ? 'accent' : 'text'}
          style={[isToday && styles.today, info?.predicted && !period && styles.predicted]}>
          {Number(date.slice(8))}
        </Text>
      </View>
      <View style={[styles.dot, trained && { backgroundColor: colors.text }]} />
    </Pressable>
  );
}

/** What the colors in the calendar mean. */
function Legend() {
  const { colors } = useTheme();
  const styles = useStyles();
  return (
    <View style={styles.legend}>
      {PHASES.map((phase) => (
        <View key={phase.key} style={styles.legendItem}>
          <View style={[styles.legendSwatch, { backgroundColor: colors[phase.color] }]} />
          <Text variant="caption">{phase.label}</Text>
        </View>
      ))}
      <View style={styles.legendItem}>
        <View style={[styles.dot, { backgroundColor: colors.text }]} />
        <Text variant="caption">Entreno</Text>
      </View>
    </View>
  );
}

/** The selected day: its phase, the sessions done, and period, energy and symptoms to log. */
function DayPanel({
  day,
  model,
  logs,
}: {
  day: CycleDay;
  model: CycleModel;
  logs: {
    id: string;
    workout: { name: string } | null;
    setCount: number;
    duration_seconds: number | null;
    mood: number | null;
  }[];
}) {
  const { colors } = useTheme();
  const styles = useStyles();
  const saveDay = useSaveCycleDay();
  const info = phaseOn(model, day.date);
  const future = day.date > model.today;
  const save = (patch: Partial<CycleDay>) => saveDay.mutate({ ...day, ...patch });

  return (
    <View style={styles.panel}>
      <View style={styles.panelHeader}>
        <Text variant="heading">{capitalize(dayFormatter.format(parseLocal(day.date)))}</Text>
        {info ? (
          <View style={styles.phaseRow}>
            <View style={[styles.legendSwatch, { backgroundColor: colors[phaseColor(info.phase)] }]} />
            <Text variant="label" color="textMuted">
              Día {info.cycleDay} del ciclo · {phaseLabel(info.phase)}
              {info.predicted ? ' (estimado)' : ''}
            </Text>
          </View>
        ) : null}
      </View>

      {future ? (
        <Text variant="label" color="textMuted">
          Día futuro: solo se muestra la estimación.
        </Text>
      ) : (
        <>
          <View style={styles.chips}>
            <Chip
              label={day.period ? 'Periodo ✓' : 'Marcar periodo'}
              selected={day.period}
              onPress={() => save({ period: !day.period })}
            />
          </View>

          <View style={styles.section}>
            <Text variant="label" color="textMuted">
              Energía
            </Text>
            <View style={styles.chips}>
              {ENERGY_LEVELS.map((level) => (
                <Chip
                  key={level}
                  label={String(level)}
                  selected={day.energy === level}
                  // Tapping the selected level again clears it.
                  onPress={() => save({ energy: day.energy === level ? null : level })}
                />
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <Text variant="label" color="textMuted">
              Síntomas
            </Text>
            <View style={styles.chips}>
              {SYMPTOMS.map((symptom) => {
                const on = day.symptoms.includes(symptom);
                return (
                  <Chip
                    key={symptom}
                    label={symptom}
                    selected={on}
                    onPress={() =>
                      save({ symptoms: on ? day.symptoms.filter((s) => s !== symptom) : [...day.symptoms, symptom] })
                    }
                  />
                );
              })}
            </View>
          </View>

          {saveDay.isError ? (
            <Text variant="label" color="danger">
              No se pudo guardar: {saveDay.error.message}
            </Text>
          ) : null}
        </>
      )}

      {logs.length ? (
        <View style={styles.section}>
          <Text variant="label" color="textMuted">
            Entrenos
          </Text>
          {logs.map((log) => (
            <ListItem
              key={log.id}
              title={log.workout?.name ?? 'Rutina eliminada'}
              trailing={
                <View style={styles.trailing}>
                  <MoodIcon value={log.mood} />
                  <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
                </View>
              }
              subtitle={[
                pluralize(log.setCount, 'serie', 'series'),
                log.duration_seconds ? formatDuration(log.duration_seconds) : null,
              ]
                .filter(Boolean)
                .join(' · ')}
              onPress={() => router.push({ pathname: '/log/[logId]', params: { logId: log.id } })}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  content: { gap: spacing.lg, paddingHorizontal: spacing.xl, paddingBottom: spacing.xl },
  calendar: { gap: spacing.xs },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: spacing.sm,
  },
  week: { flexDirection: 'row' },
  weekday: { flex: 1, textAlign: 'center' },
  cell: { flex: 1, alignItems: 'center', gap: 2, paddingVertical: 2 },
  dayCircle: {
    width: 38,
    height: 38,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  daySelected: { borderColor: colors.text, borderStyle: 'solid' },
  today: { fontWeight: '700' },
  predicted: { opacity: 0.6 },
  dot: { width: 5, height: 5, borderRadius: radius.pill },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  legendSwatch: { width: 10, height: 10, borderRadius: radius.pill },
  panel: { gap: spacing.lg, padding: spacing.lg, borderRadius: radius.md, backgroundColor: colors.surface },
  panelHeader: { gap: spacing.xs },
  phaseRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  section: { gap: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  trailing: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
}));
