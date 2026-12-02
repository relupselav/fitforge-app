import { useState } from 'react';
import { ScrollView, View } from 'react-native';

import { AppearanceSettings } from '@/components/appearance-settings';
import { Button } from '@/components/ui/button';
import { TabScreen } from '@/components/ui/tab-screen';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { radius, spacing } from '@/constants/theme';
import { useProfile, useUpdateProfileName } from '@/data/profile';
import { queryClient } from '@/lib/query-client';
import { supabase } from '@/lib/supabase';
import { useAuth, useUserId } from '@/providers/auth-provider';
import { makeStyles } from '@/providers/theme-provider';

/** Account details, editable display name, appearance and sign-out. */
export default function ProfileScreen() {
  const styles = useStyles();
  const { session } = useAuth();
  const userId = useUserId();
  const profile = useProfile(userId);
  const updateName = useUpdateProfileName(userId);
  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  const email = session?.user.email ?? '';
  const savedName = profile.data?.name ?? '';
  const name = nameDraft ?? savedName;
  const displayName = savedName || email;

  const handleSignOut = async () => {
    setSigningOut(true);
    await supabase.auth.signOut();
    // Don't leak one user's cached data into the next session.
    queryClient.clear();
  };

  return (
    <TabScreen title="Perfil">
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <View style={styles.avatar} accessibilityElementsHidden importantForAccessibility="no">
            <Text variant="heading" color="accentText">
              {displayName.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={styles.cardText}>
            <Text variant="body" style={styles.name} numberOfLines={1}>
              {displayName}
            </Text>
            {savedName ? (
              <Text variant="caption" numberOfLines={1}>
                {email}
              </Text>
            ) : null}
          </View>
        </View>

        <View style={styles.section}>
          <TextField
            label="Nombre"
            placeholder="¿Cómo te llamamos?"
            value={name}
            onChangeText={setNameDraft}
            autoComplete="name"
            textContentType="name"
            error={updateName.error?.message}
            editable={!profile.isPending}
          />
          {nameDraft !== null && nameDraft.trim() !== savedName ? (
            <Button
              title="Guardar nombre"
              variant="secondary"
              loading={updateName.isPending}
              onPress={() => updateName.mutate(nameDraft, { onSuccess: () => setNameDraft(null) })}
            />
          ) : null}
        </View>

        <AppearanceSettings />

        <Button title="Cerrar sesión" variant="danger" onPress={handleSignOut} loading={signingOut} />
      </ScrollView>
    </TabScreen>
  );
}

const useStyles = makeStyles((colors) => ({
  content: { padding: spacing.xl, gap: spacing.xl },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    padding: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: radius.pill,
    backgroundColor: colors.highlight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardText: { flex: 1, gap: 2 },
  name: { fontWeight: '600' },
  section: { gap: spacing.md },
}));
