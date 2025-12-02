import { Stack } from 'expo-router';

export default function WorkoutLayout({ children }: { children: React.ReactNode }) {
  return (
    <Stack
      screenOptions={{
        headerShown: false,      // oculta el header
      }}
    >
      {children}
    </Stack>
  );
}
