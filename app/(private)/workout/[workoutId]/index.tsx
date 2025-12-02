import { useEffect, useState } from 'react';
import { View, Text, FlatList, ActivityIndicator, StyleSheet, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { supabase } from '../../../../lib/supabase';
import Colors from '../../../../constants/Colors';
import useColorScheme from '../../../../hooks/useColorScheme';
import { Ionicons } from '@expo/vector-icons';

export default function WorkoutDetailScreen() {
    const { workoutId } = useLocalSearchParams();
    const [workout, setWorkout] = useState<{ name: string; description: string } | null>(null);
    const [exercises, setExercises] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const theme = useColorScheme();
     const router = useRouter();

    useEffect(() => {
        const fetchWorkoutData = async () => {
            setLoading(true);

            // workout
            const { data: workoutData, error: workoutError } = await supabase
                .from('workouts')
                .select('name, description')
                .eq('id', workoutId)
                .single();

            if (!workoutError && workoutData) setWorkout(workoutData);

            // excercises
            const { data: exercisesData, error: exercisesError } = await supabase
                .from('workout_exercises')
                .select(`
          id,
          target_sets,
          target_reps,
          target_rir,
          notes,
          exercises (
            name,
            equipment
          )
        `)
                .eq('workout_id', workoutId);

            if (!exercisesError && exercisesData) setExercises(exercisesData);

            setLoading(false);
        };

        fetchWorkoutData();
    }, [workoutId]);


    if (loading) {
        return (
            <View
                style={[
                    styles.container,
                    { backgroundColor: Colors[theme].background, justifyContent: 'center', alignItems: 'center' },
                ]}
            >
                <ActivityIndicator size="large" color="#ff6152" />
            </View>
        );
    }

    return (
        <View style={{ flex: 1, backgroundColor: Colors[theme].background }}>
              <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <Ionicons name="arrow-back" size={28} color="white" />
      </TouchableOpacity>
            {workout && (
                <View style={{ paddingHorizontal: 16, marginBottom: 16, marginTop: 100 }}>
                    <Text style={styles.title}>{workout.name}</Text>
                    <Text style={styles.description}>{workout.description}</Text>
                </View>
            )}
            <FlatList
                contentContainerStyle={{ padding: 16 }}
                data={exercises}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <View style={[styles.card, { backgroundColor: Colors[theme].card }]}>
                        <Text style={styles.cardTitle}>{item.exercises?.name}</Text>
                        <Text style={styles.subtitle}>
                            {item.target_sets} sets • {item.target_reps} reps • {item.exercises?.equipment}
                        </Text>
                    </View>
                )}
                ListEmptyComponent={<Text style={{ color: 'gray', textAlign: 'center' }}>No hay ejercicios aún</Text>}
            />
            {exercises.length === 0 ? (
    <TouchableOpacity
      style={styles.button}
      onPress={() => router.push(`/workout/${workoutId}/add`)}
    >
      <Text style={styles.buttonText}>Agregar Ejercicio</Text>
    </TouchableOpacity>
  ) : (
    <TouchableOpacity
      style={styles.button}
    //   onPress={() => Alert.alert('Empezar workout', 'Aquí iría la lógica para iniciar')}
    >
      <Text style={styles.buttonText}>Comenzar Workout</Text>
    </TouchableOpacity>
  )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
      backButton: { position: 'absolute', top: 40, left: 16, zIndex: 10 },
    title: { fontSize: 22, fontWeight: 'bold', color: 'white', marginBottom: 16 },
    card: { padding: 16, borderRadius: 10, marginBottom: 12 },
    cardTitle: { color: 'white', fontSize: 18, fontWeight: 'bold' },
    meta: { color: '#ff6152', marginTop: 4, fontSize: 14 },
    subtitle: { color: 'gray', marginTop: 4 },
    description: { color: '#ccc', marginTop: 6, fontSize: 12 },
    button: {
        backgroundColor: '#ff6152',
        paddingVertical: 14,
        borderRadius: 24,
        alignItems: 'center',
        margin: 20,
    },
    buttonText: { color: 'white', fontSize: 16, fontWeight: '600' },
});
