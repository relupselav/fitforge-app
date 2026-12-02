import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { FlatList, View } from 'react-native';

import { MoodIcon } from '@/components/mood-picker';
import { PhaseStats } from '@/components/phase-stats';
import { ListItem } from '@/components/ui/list-item';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/states';
import { TabScreen } from '@/components/ui/tab-screen';
import { Text } from '@/components/ui/text';
import { radius, spacing } from '@/constants/theme';
import { useCycleDays } from '@/data/cycle';
import { useLogs } from '@/data/logs';
import { formatDate, formatDuration, pluralize } from '@/lib/format';
import { makeStyles, useTheme } from '@/providers/theme-provider';

/** Monday 00:00 of the current week, local time. */
function startOfWeek(now: Date) {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
}

/** Weekly stats, training by cycle phase and the history of logged sessions. */
export default function ProgressScreen() {
  const { colors } = useTheme();
  const styles = useStyles();
  const logs = useLogs();
  const cycleDays = useCycleDays();

  if (logs.isPending) {
    return (
      <TabScreen title="Progreso">
        <LoadingState />
      </TabScreen>
    );
  }
  if (logs.isError) {
    return (
      <TabScreen title="Progreso">
        <ErrorState error={logs.error} onRetry={logs.refetch} />
      </TabScreen>
    );
  }

  const weekStart = startOfWeek(new Date());
  const thisWeek = logs.data.filter((log) => new Date(`${log.date}T00:00:00`) >= weekStart);
  const weekVolume = thisWeek.reduce((sum, log) => sum + log.volume, 0);

  return (
    <TabScreen title="Progreso">
      <FlatList
        data={logs.data}
        keyExtractor={(log) => log.id}
        contentContainerStyle={styles.list}
        refreshing={logs.isRefetching}
        onRefresh={logs.refetch}
        ListHeaderComponent={
          logs.data.length ? (
            <View style={styles.header}>
              <View style={styles.stats}>
                <Stat label="Esta semana" value={pluralize(thisWeek.length, 'entreno', 'entrenos')} />
                <Stat label="Volumen semanal" value={`${Math.round(weekVolume)} kg`} />
              </View>
              {cycleDays.data ? <PhaseStats logs={logs.data} cycleDays={cycleDays.data} /> : null}
              <Text variant="heading">Historial</Text>
            </View>
          ) : undefined
        }
        ListEmptyComponent={
          <EmptyState
            title="Aún no hay entrenamientos"
            message="Cuando termines un entreno aparecerá aquí con tus series y volumen."
          />
        }
        renderItem={({ item }) => (
          <ListItem
            title={item.workout?.name ?? 'Rutina eliminada'}
            trailing={
              <View style={styles.trailing}>
                <MoodIcon value={item.mood} />
                <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
              </View>
            }
            subtitle={[
              formatDate(item.date),
              pluralize(item.setCount, 'serie', 'series'),
              item.duration_seconds ? formatDuration(item.duration_seconds) : null,
            ]
              .filter(Boolean)
              .join(' · ')}
            onPress={() => router.push({ pathname: '/log/[logId]', params: { logId: item.id } })}
          />
        )}
      />
    </TabScreen>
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

const useStyles = makeStyles((colors) => ({
  list: { flexGrow: 1, gap: spacing.sm, paddingHorizontal: spacing.xl, paddingBottom: spacing.xl },
  header: { gap: spacing.lg, paddingBottom: spacing.xs },
  stats: { flexDirection: 'row', gap: spacing.md },
  trailing: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  stat: { flex: 1, gap: spacing.xs, padding: spacing.lg, borderRadius: radius.md, backgroundColor: colors.surface },
}));
