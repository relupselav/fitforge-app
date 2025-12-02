import { useEffect, useState } from 'react'
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { supabase } from '../../../../../lib/supabase'
import Colors from '../../../../../constants/Colors';
import useColorScheme from '../../../../../hooks/useColorScheme';


export default function WorkoutsScreen() {
  const { planId } = useLocalSearchParams()
  const [workouts, setWorkouts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter();
  const theme = useColorScheme();

  useEffect(() => {
    const fetchWorkouts = async () => {
      const { data, error } = await supabase
        .from('workouts')
        .select('*')
        .eq('plan_id', planId)
        .order('day', { ascending: true })

      if (!error && data) setWorkouts(data)
      setLoading(false)
    }

    fetchWorkouts()
  }, [planId])

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors[theme].background }}>
        <ActivityIndicator size="large" color="#ff6152" />
      </View>
    )
  }

  return (
    <View style={{ flex: 1, backgroundColor: Colors[theme].background }}>
      <FlatList
        data={workouts}
        contentContainerStyle={{ padding: 16 }}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.card, { backgroundColor: Colors[theme].card }]}
            onPress={() => router.push(`/workout/${item.id}`)} 
          >
            <Text style={styles.cardTitle}>{item.name}</Text>
            {item.description && <Text style={styles.subtitle}>{item.description}</Text>}
                      {item.duration_minutes && (
                        <Text style={styles.subtitle}>{item.duration_minutes} min</Text>
                      )}
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={{ color: 'gray', textAlign: 'center', marginTop: 20 }}>
            No hay workouts en este plan todavía
          </Text>
        }
      />
    </View>
  )
}

const styles = StyleSheet.create({
  card: { padding: 16, marginBottom: 12, borderRadius: 10 },
  cardTitle: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  subtitle: { color: 'gray', marginTop: 4 },
})
