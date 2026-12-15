// src/hooks/useAuth.tsx
import { createContext, useContext, useEffect, useState, useCallback, useRef, type ReactNode } from 'react';
import type { User, Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import type { Profile } from '../lib/types';

interface AuthState {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  isAdmin: boolean;
  hasTeamAccess: boolean;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthState>({
  user: null,
  session: null,
  profile: null,
  loading: true,
  isAdmin: false,
  hasTeamAccess: false,
  refreshProfile: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const activeUserId=useRef<string|null>(null);

  const fetchProfile = useCallback(async (userId: string) => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();
    setProfile(data as Profile | null);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (user) {
      await fetchProfile(user.id);
    }
  }, [user, fetchProfile]);

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      const { data: { session: restored } } = await supabase.auth.getSession();
      if (!active) return;
      activeUserId.current=restored?.user.id??null;
      setSession(restored);
      setUser(restored?.user ?? null);
      if (restored?.user) await fetchProfile(restored.user.id);
      if (active) setLoading(false);
    }

    void restoreSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, s) => {
      if (!active) return;
      const nextId=s?.user.id??null;
      const sameUser=nextId===activeUserId.current;
      activeUserId.current=nextId;
      setSession(s);
      setUser(s?.user ?? null);
      // A token refresh must not unmount an editor and discard its unsaved file.
      if(!sameUser)setLoading(true);
      if (s?.user) {
        void fetchProfile(s.user.id).finally(() => {
          if (active) setLoading(false);
        });
      } else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [fetchProfile]);

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        loading,
        isAdmin: Boolean(profile?.is_active && ['admin','super_admin'].includes(profile.role)),
        hasTeamAccess: Boolean(profile?.is_active && (['admin','super_admin'].includes(profile.role) || profile.is_team_member)),
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
