import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
  TextInput,
  Button,
  Text,
  Alert,
  TouchableOpacity,
  StyleSheet
} from 'react-native';
import { supabase } from '../lib/supabase';
import { useRouter } from 'expo-router';

import useColorScheme from '../hooks/useColorScheme';
import Colors from '../constants/Colors';

import PrimaryButton from '../components/PrimaryButton';
import DarkTextInput from '../components/DarkTextInput';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();

  const handleLogin = async () => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      Alert.alert('Login Error', error.message);
      return;
    }

    // Navigate only if login was successful
    if (data.user) {
      Alert.alert('Success', 'Logged in!');
      router.replace('/(tabs)/home'); // prevent going back to login
    }
  };


  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Ingresa a Fitforge</Text>

        <DarkTextInput
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <DarkTextInput
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <PrimaryButton title="Log In" onPress={handleLogin} />

        <TouchableOpacity onPress={() => router.push('/signup')} style={styles.linkContainer}>
          <Text style={styles.link}>Don’t have an account? Sign up</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );

}

const theme = useColorScheme();
const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: Colors[theme].background,
  },
  text: {
    color: Colors[theme].text,
  },
  title: {
    fontSize: 24,
    marginBottom: 20,
    textAlign: 'center',
    fontWeight: 'bold',
    color: '#111827',
  },
  linkContainer: {
    marginTop: 20,
  },
  link: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontSize: 14,
  },
});
