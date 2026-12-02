import { Stack } from 'expo-router';

export const unstable_settings = {
  initialRouteName: 'welcome',
};

/** Stack for the signed-out screens. */
export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShadowVisible: false, headerBackButtonDisplayMode: 'minimal' }}>
      <Stack.Screen name="welcome" options={{ headerShown: false }} />
      <Stack.Screen name="sign-in" options={{ title: 'Ingresa a Fitforge' }} />
      <Stack.Screen name="sign-up" options={{ title: 'Únete a Fitforge' }} />
    </Stack>
  );
}
