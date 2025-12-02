
import { useEffect, useState } from 'react';
import { View, Text, FlatList, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { supabase } from '../../../../lib/supabase';
import Colors from '../../../../constants/Colors';
import useColorScheme from '../../../../hooks/useColorScheme';
import { Ionicons } from '@expo/vector-icons';


export default function NewExerciseScreen() {
  const { workoutId } = useLocalSearchParams();
  const router = useRouter();
  const theme = useColorScheme();

  const [exercises, setExercises] = useState<any[]>([]);
  const [selectedExercise, setSelectedExercise] = useState<any | null>(null);
  const [targetSets, setTargetSets] = useState('');
  const [targetReps, setTargetReps] = useState('');
  const [targetRir, setTargetRir] = useState('');

  const [routineList, setRoutineList] = useState<any[]>([]);

  useEffect(() => {
    const fetchExercises = async () => {
      const { data, error } = await supabase
        .from('exercises')
        .select('*')
        .order('name');

      if (!error && data) setExercises(data);
    };
    fetchExercises();
  }, []);

  const handleAddExercise = () => {
    if (!selectedExercise) return Alert.alert('Error', 'Debes seleccionar un ejercicio');
    if (!targetSets || !targetReps || !targetRir) return Alert.alert('Error', 'Debes completar sets, reps y RIR');

    setRoutineList((prev) => [
      ...prev,
      {
        ...selectedExercise,
        target_sets: parseInt(targetSets),
        target_reps: parseInt(targetReps),
        target_rir: parseInt(targetRir),
      },
    ]);

    setSelectedExercise(null);
    setTargetSets('');
    setTargetReps('');
    setTargetRir('');
  };

  const handleSaveRoutine = async () => {
    if (routineList.length === 0) return Alert.alert('Error', 'Agrega al menos un ejercicio');

    const inserts = routineList.map((item) => ({
      workout_id: workoutId,
      exercise_id: item.id,
      target_sets: item.target_sets,
      target_reps: item.target_reps,
      target_rir: item.target_rir,
    }));

    const { error } = await supabase.from('workout_exercises').insert(inserts);

    if (error) {
      console.error(error);
      return Alert.alert('Error', 'No se pudo guardar la rutina');
    }

    router.back();
  };

  return (
    <View style={[styles.container, { backgroundColor: Colors[theme].background }]}>
      <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <Ionicons name="arrow-back" size={28} color="white" />
      </TouchableOpacity>

      <Text style={styles.title}>Agregar Ejercicios</Text>

      {/* Dropdown mostrando solo nombre */}
      <FlatList
        data={exercises}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.exerciseItem,
              selectedExercise?.id === item.id && { borderColor: '#ff6152', borderWidth: 2 },
            ]}
            onPress={() => setSelectedExercise(item)}
          >
            <Text style={styles.exerciseName}>{item.name}</Text>
          </TouchableOpacity>
        )}
        style={{ maxHeight: 200, marginBottom: 12 }}
      />

      {/* Mostrar descripción y equipo solo cuando se selecciona */}
      {selectedExercise && (
        <View style={{ marginBottom: 12 }}>
          {selectedExercise.description && (
            <Text style={styles.exerciseDescription}>{selectedExercise.description}</Text>
          )}
          {selectedExercise.equipment && (
            <Text style={styles.exerciseEquipment}>Equipo: {selectedExercise.equipment}</Text>
          )}
        </View>
      )}

      {/* Inputs de sets, reps y RIR */}
      <TextInput
        style={styles.input}
        placeholder="Sets"
        placeholderTextColor="gray"
        keyboardType="numeric"
        value={targetSets}
        onChangeText={setTargetSets}
      />
      <TextInput
        style={styles.input}
        placeholder="Reps"
        placeholderTextColor="gray"
        keyboardType="numeric"
        value={targetReps}
        onChangeText={setTargetReps}
      />
      <TextInput
        style={styles.input}
        placeholder="RIR"
        placeholderTextColor="gray"
        keyboardType="numeric"
        value={targetRir}
        onChangeText={setTargetRir}
      />

      <TouchableOpacity style={styles.addButton} onPress={handleAddExercise}>
        <Text style={styles.buttonText}>Añadir a la rutina</Text>
      </TouchableOpacity>

      {/* Lista temporal */}
      <Text style={styles.subtitle}>Ejercicios agregados:</Text>
      <FlatList
        data={routineList}
        keyExtractor={(item, index) => item.id + index}
        renderItem={({ item }) => (
          <View style={[styles.exerciseItem, { borderColor: '#ff6152', borderWidth: 1 }]}>
            <Text style={styles.exerciseName}>{item.name}</Text>
            <Text style={styles.subtitle}>
              {item.target_sets} sets × {item.target_reps} reps • RIR {item.target_rir}
            </Text>
          </View>
        )}
        style={{ maxHeight: 300, marginVertical: 12 }}
      />

      <TouchableOpacity style={styles.button} onPress={handleSaveRoutine}>
        <Text style={styles.buttonText}>Confirmar rutina</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  backButton: { position: 'absolute', top: 40, left: 16, zIndex: 10 },
  title: { fontSize: 24, fontWeight: 'bold', color: 'white', marginVertical: 20 },
  subtitle: { color: 'gray', fontSize: 14, marginTop: 8, marginBottom: 4 },
  exerciseItem: {
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#1e1e1e',
    marginBottom: 10,
  },
  exerciseName: { color: 'white', fontSize: 16, fontWeight: 'bold' },
  exerciseEquipment: { color: 'gray', fontSize: 14 },
  exerciseDescription: { color: '#aaa', fontSize: 12, marginTop: 4 },
  input: {
    borderWidth: 1,
    borderColor: 'gray',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 12,
    color: 'white',
  },
  addButton: {
    backgroundColor: '#ffa500',
    paddingVertical: 12,
    borderRadius: 24,
    alignItems: 'center',
    marginBottom: 12,
  },
  button: {
    backgroundColor: '#ff6152',
    paddingVertical: 14,
    borderRadius: 24,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonText: { color: 'white', fontSize: 16, fontWeight: '600' },
});
