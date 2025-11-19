import { useState } from 'react';
import { View, Text, TextInput, Alert, TouchableOpacity, StyleSheet } from 'react-native';
import { supabase } from '../lib/supabase';
import { useRouter } from 'expo-router';

import useColorScheme from '../hooks/useColorScheme';
import Colors from '../constants/Colors';

import PrimaryButton from '../components/PrimaryButton';
import DarkTextInput from '../components/DarkTextInput';

export default function Signup() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();

  const handleSignup = async () => {
    const { data, error } = await supabase.auth.signUp({ email, password });

    if (error) {
      Alert.alert('Sign Up Error', error.message);
      return;
    }

    if (data.user) {
      // console.log('User ID:', data.user.id); 
      const { error: dbError } = await supabase
        .from('users')
        .insert({ id: data.user.id, email });

      if (dbError) {
        console.error('Insert failed:', dbError); // 👈 log any error
        Alert.alert('Database Error', dbError.message);
      } else {
        // console.log('User inserted successfully ✅');
        Alert.alert('Success', 'Account created!');
        router.replace('/login');
      }
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Unete a Fitgorge</Text>

      <DarkTextInput
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
      />

      <DarkTextInput
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <PrimaryButton title="Create Account" onPress={handleSignup} />

      <TouchableOpacity onPress={() => router.push('/login')} style={styles.linkContainer}>
        <Text style={styles.link}>Already have an account? Log in</Text>
      </TouchableOpacity>
    </View>
  );
}

const theme = useColorScheme(); 
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: Colors[theme].background
  },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 24, textAlign: 'center', color: '#111827' },
  linkContainer: { marginTop: 20 },
  link: { color: '#FFFFFF', textAlign: 'center' }
});
