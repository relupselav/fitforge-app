import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { Pressable, Switch, View } from 'react-native';

import { Stepper } from '@/components/ui/stepper';
import { Text } from '@/components/ui/text';
import { radius, spacing } from '@/constants/theme';
import { formatRepRange, type RepRange } from '@/lib/format';
import { makeStyles, useTheme } from '@/providers/theme-provider';

export type ExerciseConfig = { sets: number; reps: RepRange; unilateral: boolean };

type ExerciseConfigRowProps = {
  name: string;
  /**
   * Equipment and variant, shown before the targets: names repeat across them
   * (e.g. "Jalón al pecho" with "Polea" or "Polea · Agarre supino").
   */
  setup?: string | null;
  /** The user's personal note on the exercise, shown under the targets. */
  note?: string | null;
  /** Shows the "Unilateral" switch; only for exercises that can be done one side at a time. */
  supportsUnilateral?: boolean;
  value: ExerciseConfig;
  onChange: (value: ExerciseConfig) => void;
  expanded: boolean;
  onToggle: () => void;
  /** Extra actions shown when expanded (e.g. Guardar / Quitar). */
  actions?: ReactNode;
  /** Rendered at the left of the header, e.g. a drag handle. */
  leading?: ReactNode;
};

/**
 * Collapsible row showing "4 series · 8-12 reps"; expands into steppers to edit it and,
 * for exercises that support it, a switch to do it one side at a time.
 */
export function ExerciseConfigRow({
  name,
  setup,
  note,
  supportsUnilateral,
  value,
  onChange,
  expanded,
  onToggle,
  actions,
  leading,
}: ExerciseConfigRowProps) {
  const { colors } = useTheme();
  const styles = useStyles();
  const { sets, reps, unilateral } = value;

  return (
    <View style={[styles.card, expanded && styles.cardExpanded]}>
      <View style={styles.headerRow}>
        {leading}
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded }}
          accessibilityHint="Editar series y repeticiones"
          onPress={onToggle}
          style={styles.header}>
          <View style={styles.headerText}>
            <Text variant="body" style={styles.name} numberOfLines={1}>
              {name}
            </Text>
            <Text variant="caption">
              {setup ? `${setup} · ` : ''}
              {unilateral ? 'Unilateral · ' : ''}
              {sets} {sets === 1 ? 'serie' : 'series'} · {formatRepRange(reps)} reps
            </Text>
            {note ? (
              <Text variant="caption" color="text" numberOfLines={2}>
                {note}
              </Text>
            ) : null}
          </View>
          <Ionicons name={expanded ? 'chevron-up' : 'create-outline'} size={20} color={colors.textMuted} />
        </Pressable>
      </View>

      {expanded ? (
        <View style={styles.body}>
          <Stepper label="Series" value={sets} min={1} max={10} onChange={(n) => onChange({ ...value, sets: n })} />
          <View style={styles.repsRow}>
            <Stepper
              label="Reps mín."
              value={reps.min}
              min={1}
              max={50}
              onChange={(n) => onChange({ ...value, reps: { min: n, max: Math.max(n, reps.max) } })}
            />
            <Stepper
              label="Reps máx."
              value={reps.max}
              min={1}
              max={50}
              onChange={(n) => onChange({ ...value, reps: { min: Math.min(n, reps.min), max: n } })}
            />
          </View>
          {supportsUnilateral ? (
            <View style={styles.switchRow}>
              <View style={styles.switchText}>
                <Text variant="body">Unilateral</Text>
                <Text variant="caption">Un lado a la vez; su peso se guarda aparte.</Text>
              </View>
              <Switch
                accessibilityLabel="Unilateral"
                value={unilateral}
                onValueChange={(on) => onChange({ ...value, unilateral: on })}
                trackColor={{ true: colors.highlight, false: colors.border }}
                thumbColor={colors.text}
                // Web only: the default thumb color ignores thumbColor when on.
                {...{ activeThumbColor: colors.text }}
              />
            </View>
          ) : null}
          {actions ? <View style={styles.actions}>{actions}</View> : null}
        </View>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  card: {
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  cardExpanded: { borderColor: colors.border },
  headerRow: { flexDirection: 'row', alignItems: 'center' },
  header: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg },
  headerText: { flex: 1, gap: 2 },
  name: { fontWeight: '600' },
  body: { gap: spacing.md, paddingHorizontal: spacing.lg, paddingBottom: spacing.lg },
  repsRow: { flexDirection: 'row', gap: spacing.md },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  switchText: { flex: 1, gap: 2 },
  actions: { flexDirection: 'row', gap: spacing.md, justifyContent: 'flex-end' },
}));
