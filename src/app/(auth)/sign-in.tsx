import { Link } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { Button } from '@/components/ui/button';
import { FormScreen } from '@/components/ui/form-screen';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { supabase } from '@/lib/supabase';

/** Email and password sign-in. */
export default function SignInScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!email.trim() || !password) {
      setError('Ingresa tu email y contraseña.');
      return;
    }
    setSubmitting(true);
    setError(null);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setSubmitting(false);
    // On success the auth listener updates the session and the root
    // navigator's protected routes move the user into the app.
    if (error) setError(error.message);
  };

  return (
    <FormScreen>
      <TextField
        label="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
        returnKeyType="next"
      />
      <TextField
        label="Contraseña"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="go"
        onSubmitEditing={handleSubmit}
      />
      {error ? (
        <Text variant="label" color="danger" accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}
      <Button title="Iniciar sesión" onPress={handleSubmit} loading={submitting} />
      <Link href="/sign-up" replace style={styles.link}>
        <Text variant="label" color="textMuted">
          ¿No tienes una cuenta? <Text variant="label">Regístrate</Text>
        </Text>
      </Link>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  link: { alignSelf: 'center', padding: 8 },
});
