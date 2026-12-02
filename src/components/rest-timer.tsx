import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { Platform, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { radius, spacing } from '@/constants/theme';
import { formatClock } from '@/lib/format';
import { makeStyles } from '@/providers/theme-provider';

type RestTimerProps = {
  /** Epoch ms when the rest ends. Based on wall-clock time, so it stays correct if the app is backgrounded. */
  endsAt: number;
  onExtend: (seconds: number) => void;
  onDone: () => void;
};

/** Countdown between sets with +15 s and skip actions; vibrates when it ends. */
export function RestTimer({ endsAt, onExtend, onDone }: RestTimerProps) {
  const styles = useStyles();
  const [remaining, setRemaining] = useState(() => Math.max(0, (endsAt - Date.now()) / 1000));

  useEffect(() => {
    const id = setInterval(() => {
      const seconds = (endsAt - Date.now()) / 1000;
      if (seconds <= 0) {
        clearInterval(id);
        if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        onDone();
      } else {
        setRemaining(seconds);
      }
    }, 250);
    return () => clearInterval(id);
  }, [endsAt, onDone]);

  return (
    <View style={styles.card} accessibilityLiveRegion="polite">
      <Text variant="caption">Descanso</Text>
      <Text variant="display" accessibilityLabel={`Descanso: ${Math.ceil(remaining)} segundos`}>
        {formatClock(remaining)}
      </Text>
      <View style={styles.actions}>
        <Button title="+15 s" variant="secondary" onPress={() => onExtend(15)} style={styles.action} />
        <Button title="Saltar" variant="secondary" onPress={onDone} style={styles.action} />
      </View>
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  card: {
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  actions: { flexDirection: 'row', gap: spacing.md, alignSelf: 'stretch' },
  action: { flex: 1 },
}));
