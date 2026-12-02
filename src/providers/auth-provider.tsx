import type { Session } from '@supabase/supabase-js';
import { createContext, use, useEffect, useState, type PropsWithChildren } from 'react';

import { supabase } from '@/lib/supabase';

type AuthState = {
  session: Session | null;
  /** True until the persisted session has been restored from storage. */
  isLoading: boolean;
};

const AuthContext = createContext<AuthState>({ session: null, isLoading: true });

/** Holds the current Supabase session and keeps it in sync with auth events. */
export function AuthProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState<AuthState>({ session: null, isLoading: true });

  useEffect(() => {
    // Fires INITIAL_SESSION immediately with the restored session, then on every change.
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setState({ session, isLoading: false });
    });
    return () => data.subscription.unsubscribe();
  }, []);

  return <AuthContext value={state}>{children}</AuthContext>;
}

/** Current session and whether it is still being restored. */
export function useAuth() {
  return use(AuthContext);
}

/** For screens inside the signed-in stack, where a session is guaranteed. */
export function useUserId() {
  const { session } = useAuth();
  if (!session) throw new Error('useUserId called outside the signed-in stack');
  return session.user.id;
}
