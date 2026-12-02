import { Ionicons } from '@expo/vector-icons';
import { NativeTabs } from 'expo-router/native-tabs';

import { colors } from '@/constants/theme';
import { tabs } from '@/constants/tabs';

/** Native bottom tabs (iOS and Android): plans, exercises, progress and profile. */
export default function TabsLayout() {
  return (
    <NativeTabs
      backgroundColor={colors.background}
      tintColor={colors.accent}
      iconColor={colors.textMuted}
      labelStyle={{ color: colors.textMuted }}
      indicatorColor={colors.surfaceRaised}>
      {tabs.map((tab) => (
        <NativeTabs.Trigger key={tab.name} name={tab.name}>
          <NativeTabs.Trigger.Label>{tab.label}</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon src={<NativeTabs.Trigger.VectorIcon family={Ionicons} name={tab.icon} />} />
        </NativeTabs.Trigger>
      ))}
    </NativeTabs>
  );
}
