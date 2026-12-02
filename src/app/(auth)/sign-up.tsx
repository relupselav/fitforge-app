import { Link } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { Button } from '@/components/ui/button';
import { FormScreen } from '@/components/ui/form-screen';
import { EmptyState } from '@/components/ui/states';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { supabase } from '@/lib/supabase';

const MIN_PASSWORD_LENGTH = 8;

/** Account creation; shows a confirmation notice when email verification is required. */
export default function SignUpScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [needsConfirmation, setNeedsConfirmation] = useState(false);

  const handleSubmit = async () => {
    if (!email.trim()) {
      setError('Ingresa tu email.');
      return;
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`);
      return;
    }
    setSubmitting(true);
    setError(null);
    const { data, error } = await supabase.auth.signUp({ email: email.trim(), password });
    setSubmitting(false);

    if (error) {
      setError(error.message);
    } else if (!data.session) {
      // Email confirmation is enabled in Supabase: no session until the link is clicked.
      setNeedsConfirmation(true);
    }
    // Otherwise the auth listener picks up the new session and the app opens.
  };

  if (needsConfirmation) {
    return (
      <EmptyState
        title="Revisa tu correo"
        message={`Te enviamos un enlace a ${email.trim()} para confirmar tu cuenta.`}
        action={
          <Link href="/sign-in" replace asChild>
            <Button title="Ir a iniciar sesión" variant="secondary" />
          </Link>
        }
      />
    );
  }

  return (
    <FormScreen>
      <Text variant="body" color="textMuted">
        Regístrate para guardar tus rutinas y progreso.
      </Text>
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
        placeholder={`Mínimo ${MIN_PASSWORD_LENGTH} caracteres`}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="go"
        onSubmitEditing={handleSubmit}
      />
      {error ? (
        <Text variant="label" color="danger" accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}
      <Button title="Crear cuenta" onPress={handleSubmit} loading={submitting} />
      <Link href="/sign-in" replace style={styles.link}>
        <Text variant="label" color="textMuted">
          ¿Ya tienes una cuenta? <Text variant="label">Ingresa aquí</Text>
        </Text>
      </Link>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  link: { alignSelf: 'center', padding: 8 },
});
