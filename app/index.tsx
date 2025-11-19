import React from 'react';
import { ImageBackground, Text, View, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';

export default function Welcome() {
  const router = useRouter();

  return (
    <ImageBackground
      source={require('../assets/welcome.jpg')}
      style={styles.background}
      resizeMode="cover"
    >
      <View style={styles.overlay}>
        <Text style={styles.title}>Bienvenido a Fitforge!</Text>
        <Text style={styles.subtitle}>
          Tu mejor aliado para gestionar ejercicios y rutinas. Libera tu potencial y alcanza tus objetivos.
        </Text>

        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.outlineButton} onPress={() => router.push('/signup')}>
            <Text style={styles.outlineButtonText}>Comienza ya!</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.fillButton} onPress={() => router.push('/login')}>
            <Text style={styles.fillButtonText}>Ingresar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ImageBackground>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  background: {
    flex: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject, // covers entire screen
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: 24,
    justifyContent: 'flex-end',
  },
  title: {
    color: '#fff',
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  subtitle: {
    color: '#e5e5e5',
    fontSize: 16,
    marginBottom: 32,
  },
  buttonContainer: {
    flexDirection: 'row', 
    alignItems: 'flex-start', // Align to the left
    gap: 12,
  },
  outlineButton: {
    borderColor: '#fff',
    borderWidth: 1,
    borderRadius: 24,
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  outlineButtonText: {
    color: '#fff',
    fontSize: 16,
  },
  fillButton: {
    backgroundColor: '#fb5f5f',
    borderRadius: 24,
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  fillButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
