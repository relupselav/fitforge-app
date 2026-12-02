import { Link } from 'expo-router';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { spacing } from '@/constants/theme';
import { makeStyles } from '@/providers/theme-provider';

/** Landing screen with links to sign in or create an account. */
export default function WelcomeScreen() {
  const styles = useStyles();
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.hero}>
        <Text variant="display" accessibilityRole="header">
          Fitforge
          <Text variant="display" color="highlight">
            .
          </Text>
        </Text>
        <Text variant="body" color="textMuted">
          Tu mejor aliado para gestionar ejercicios y rutinas. Libera tu potencial y alcanza tus objetivos.
        </Text>
      </View>

      <View style={styles.actions}>
        <Link href="/sign-up" asChild>
          <Button title="Comienza ya" />
        </Link>
        <Link href="/sign-in" asChild>
          <Button title="Ya tengo cuenta" variant="secondary" />
        </Link>
      </View>
    </SafeAreaView>
  );
}

const useStyles = makeStyles((colors) => ({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.xl,
    justifyContent: 'space-between',
  },
  hero: { flex: 1, justifyContent: 'center', gap: spacing.md },
  actions: { gap: spacing.md },
}));
