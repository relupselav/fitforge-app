import React, { useEffect } from 'react';
import { Slot, useRouter } from 'expo-router';
import { useAuth } from '../../lib/useAuth';

export default function PrivateLayout() {
  const { session, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !session) {
      // redirige a login/signup si no hay sesión
      router.replace('/signup');
    }
  }, [loading, session]);

  // mientras carga o hasta que haya sesión evitamos renderizar las pantallas privadas
  if (loading || !session) return null;

  return <Slot />;
}