import { Stack } from 'expo-router';

/** Stack for the signed-in app: the tabs plus the screens pushed or presented over them. */
export default function AppLayout() {
  return (
    <Stack screenOptions={{ headerShadowVisible: false, headerBackButtonDisplayMode: 'minimal' }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="plan/new" options={{ title: 'Nuevo plan', presentation: 'modal' }} />
      <Stack.Screen name="plan/[planId]/index" options={{ title: '' }} />
      <Stack.Screen name="plan/[planId]/edit" options={{ title: 'Editar plan', presentation: 'modal' }} />
      <Stack.Screen name="workout/new" options={{ title: 'Nueva rutina', presentation: 'modal' }} />
      <Stack.Screen name="workout/[workoutId]/index" options={{ title: '' }} />
      <Stack.Screen name="workout/[workoutId]/rename" options={{ title: 'Renombrar', presentation: 'modal' }} />
      <Stack.Screen name="workout/[workoutId]/add" options={{ title: 'Añadir ejercicios', presentation: 'modal' }} />
      <Stack.Screen
        name="workout/[workoutId]/session"
        options={{ title: 'Entrenando', presentation: 'fullScreenModal', gestureEnabled: false }}
      />
      <Stack.Screen name="exercise/new" options={{ title: 'Nuevo ejercicio', presentation: 'modal' }} />
      <Stack.Screen name="exercise/[exerciseId]" options={{ title: 'Editar ejercicio', presentation: 'modal' }} />
      <Stack.Screen name="log/[logId]" options={{ title: 'Detalle' }} />
    </Stack>
  );
}
