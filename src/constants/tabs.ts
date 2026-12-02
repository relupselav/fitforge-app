import type { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';

type Tab = {
  /** Route file name inside `(tabs)`. */
  name: string;
  label: string;
  icon: ComponentProps<typeof Ionicons>['name'];
};

/** Bottom tabs, shared by the native and web tab layouts. */
export const tabs: Tab[] = [
  { name: 'index', label: 'Rutinas', icon: 'barbell' },
  { name: 'exercises', label: 'Ejercicios', icon: 'search' },
  { name: 'progress', label: 'Progreso', icon: 'pulse' },
  { name: 'profile', label: 'Perfil', icon: 'person' },
];
