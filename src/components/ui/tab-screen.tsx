import type { PropsWithChildren, ReactNode } from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Text } from '@/components/ui/text';
import { spacing } from '@/constants/theme';
import { makeStyles } from '@/providers/theme-provider';

type TabScreenProps = PropsWithChildren<{
  title: string;
  /** Optional action shown at the right of the title (e.g. an add button). */
  action?: ReactNode;
}>;

/** Root layout for a tab: large title + content. Native tabs have no header of their own. */
export function TabScreen({ title, action, children }: TabScreenProps) {
  const styles = useStyles();
  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Text variant="title" accessibilityRole="header">
          {title}
        </Text>
        {action}
      </View>
      <View style={styles.body}>{children}</View>
    </SafeAreaView>
  );
}

const useStyles = makeStyles((colors) => ({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  body: { flex: 1 },
}));
