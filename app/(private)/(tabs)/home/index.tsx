import { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '../../../../lib/supabase';
import Colors from '../../../../constants/Colors';
import useColorScheme from '../../../../hooks/useColorScheme';

export default function PlansScreen() {
  const [plans, setPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const theme = useColorScheme();

  useEffect(() => {
    const fetchPlans = async () => {
      const { data, error } = await supabase
        .from('plans')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error(error);
      } else if (data) {
        setPlans(data);
      }
      setLoading(false);
    };

    fetchPlans();
  }, []);

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: Colors[theme].background }]}>
        <ActivityIndicator size="large" color="#ff6152" />
      </View>
    );
  }

  // Mensaje inicial si no hay planes
  if (plans.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: Colors[theme].background }]}>
        <Text style={styles.welcomeTitle}>¡Bienvenido a FitForge!</Text>
        <Text style={styles.welcomeSubtitle}>
          Aún no tienes planes de entrenamiento. Comienza creando uno o explorando nuestros planes.
        </Text>
        <TouchableOpacity
          style={styles.button}
          onPress={() => router.push('/workout')}
        >
          <Text style={styles.buttonText}>Comenzar Entrenamiento</Text>
        </TouchableOpacity>
      </View>
    );
  }

return (
  <View style={{ flex: 1, backgroundColor: Colors[theme].background }}>
    <FlatList
      contentContainerStyle={{ padding: 16 }}
      data={plans}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <TouchableOpacity
          style={[styles.card, { backgroundColor: Colors[theme].card }]}
          onPress={() => router.push(`/home/${item.id}`)}
        >
          <Text style={styles.cardTitle}>{item.name ?? 'Sin nombre'}</Text>
          {item.goal && <Text style={styles.subtitle}>{item.goal}</Text>}
          {item.estimated_duration && (
            <Text style={styles.subtitle}>{item.estimated_duration} min</Text>
          )}
        </TouchableOpacity>
      )}
    />
  </View>
);
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  welcomeTitle: { color: 'white', fontSize: 24, fontWeight: 'bold', marginBottom: 12, textAlign: 'center' },
  welcomeSubtitle: { color: 'gray', fontSize: 16, textAlign: 'center', marginBottom: 20 },
  button: { backgroundColor: '#ff6152', paddingVertical: 12, paddingHorizontal: 24, borderRadius: 24 },
  buttonText: { color: 'white', fontWeight: '600', fontSize: 16 },
  card: { padding: 16, marginBottom: 12, borderRadius: 10 },
  cardTitle: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  subtitle: { color: 'gray', marginTop: 4 },
});
