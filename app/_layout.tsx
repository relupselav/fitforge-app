import React from 'react';
import { Stack } from 'expo-router';
import { SafeAreaView, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import useColorScheme from '../hooks/useColorScheme'; 
import Colors from '../constants/Colors';
import { AuthProvider } from '../lib/useAuth';


export default function Layout() {
 const theme = useColorScheme(); 
  const backgroundColor = Colors[theme].background;

  return (
     <AuthProvider>
    <SafeAreaView style={[styles.container, { backgroundColor }]}>
      <StatusBar style="dark" backgroundColor={backgroundColor} />
      <Stack screenOptions={{ headerShown: false }} />
    </SafeAreaView>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
});


