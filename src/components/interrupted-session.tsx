import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { radius, spacing } from '@/constants/theme';
import { useLogWorkout } from '@/data/logs';
import { draftDurationSeconds, useSessionDraft, useWriteSessionDraft } from '@/data/session-draft';
import { confirm } from '@/lib/confirm';
import { formatDate, pluralize } from '@/lib/format';
import { makeStyles, useTheme } from '@/providers/theme-provider';

/**
 * Card for a session that was left unfinished (the phone died, the app was closed): continue
 * it, save the sets done so far as they are, or discard them. Renders nothing otherwise.
 */
export function InterruptedSession() {
  const { colors } = useTheme();
  const styles = useStyles();
  const draft = useSessionDraft().data;
  const writeDraft = useWriteSessionDraft();
  const logWorkout = useLogWorkout();

  if (!draft) return null;

  const resume = () =>
    router.push({ pathname: '/workout/[workoutId]/session', params: { workoutId: draft.workoutId } });

  // Logged on the day it started, lasting until its last set.
  const saveAsIs = () =>
    logWorkout.mutate(
      {
        workoutId: draft.workoutId,
        durationSeconds: draftDurationSeconds(draft, draft.savedAt),
        sets: draft.performed,
        startedAt: draft.startedAt,
      },
      {
        onSuccess: async (logId) => {
          await writeDraft(null);
          router.push({ pathname: '/log/[logId]', params: { logId } });
        },
      },
    );

  const discard = async () => {
    const ok = await confirm(
      '¿Descartar el entreno?',
      'Perderás las series registradas que no se guardaron.',
      'Descartar',
    );
    if (ok) await writeDraft(null);
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Ionicons name="pause-circle-outline" size={20} color={colors.highlight} />
        <Text variant="heading">Entreno sin terminar</Text>
      </View>
      <Text variant="body" color="textMuted">
        {draft.workoutName} · {formatDate(new Date(draft.startedAt).toISOString())} ·{' '}
        {pluralize(draft.performed.length, 'serie registrada', 'series registradas')}
      </Text>
      {logWorkout.isError ? (
        <Text variant="label" color="danger">
          No se pudo guardar: {logWorkout.error.message}
        </Text>
      ) : null}
      <Button title="Continuar" onPress={resume} />
      <View style={styles.row}>
        <Button title="Descartar" variant="danger" onPress={discard} style={styles.flex} />
        <Button
          title="Guardar así"
          variant="secondary"
          onPress={saveAsIs}
          loading={logWorkout.isPending}
          style={styles.flex}
        />
      </View>
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  card: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.highlight,
    backgroundColor: colors.surface,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.md },
  flex: { flex: 1 },
}));
