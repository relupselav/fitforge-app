import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';

import { tabs } from '@/constants/tabs';
import { useTheme } from '@/providers/theme-provider';

/**
 * Web bottom tabs. Native tabs can't draw vector icons on web,
 * so the web build uses the JavaScript tab bar with the same tabs and icons.
 */
export default function TabsLayout() {
  const { colors } = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: { backgroundColor: colors.background, borderTopColor: colors.border },
      }}>
      {tabs.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.label,
            tabBarIcon: ({ focused, size }) => (
              <Ionicons name={tab.icon} size={size} color={focused ? colors.accent : colors.textMuted} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
