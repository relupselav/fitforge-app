
import { Tabs } from 'expo-router';
import Colors from '../../../constants/Colors';
import { Ionicons } from '@expo/vector-icons';
import useColorScheme from '../../../hooks/useColorScheme';

export default function TabLayout() {
  const theme = useColorScheme(); 

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: Colors[theme].background },
        headerTitleStyle: { color: Colors[theme].text },
        tabBarStyle: { backgroundColor: '#111' },
        tabBarActiveTintColor: Colors[theme].tint,
        tabBarInactiveTintColor: '#ccc',
        headerShadowVisible: false,
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          headerTitle: 'Fitforge',
          headerTitleAlign: 'center',
          headerStyle: { backgroundColor: Colors[theme].background }, 
          headerTintColor: Colors[theme].text,
          tabBarLabel: 'Workout',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="barbell" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="search"
        options={{
           headerShown: false,
          tabBarLabel: 'Search',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="search" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="progress"
        options={{
           headerShown: false,
          tabBarLabel: 'Progress',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="pulse" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
        headerTitle: 'Fitforge',
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
