import { useSyncExternalStore } from 'react';
import { supabase } from './supabase';
import { setState } from './store';
import type { DadType } from './types';

// Auth state used only when Supabase is enabled (see src/supabase.ts).
// Session changes are fed in by src/sync.ts via _setAuthState; the action
// functions below are called from the UI (src/components/AuthPanel.tsx).

export interface Profile {
  nickname: string;
  dadType: DadType;
}

export interface AuthState {
  /** session check has finished at least once */
  ready: boolean;
  user: { id: string; email: string } | null;
  /** null while signed out, and also when signed in but profile not set yet */
  profile: Profile | null;
}

let authState: AuthState = { ready: false, user: null, profile: null };
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

/** Internal: used by src/sync.ts to publish session/profile changes. */
export function _setAuthState(patch: Partial<AuthState>) {
  authState = { ...authState, ...patch };
  emit();
}

export function getAuthState(): AuthState {
  return authState;
}

export function useAuthState(): AuthState {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => authState,
    () => authState
  );
}

export async function signUp(
  email: string,
  password: string
): Promise<{ needsEmailConfirm: boolean }> {
  if (!supabase) throw new Error('Supabase is not configured');
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw error;
  // When email confirmation is enabled in the Supabase project, signUp
  // returns no session until the user clicks the link in the email.
  return { needsEmailConfirm: !data.session };
}

export async function signIn(email: string, password: string): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured');
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  // onAuthStateChange (in src/sync.ts) picks the session up from here.
}

export async function signOut(): Promise<void> {
  if (!supabase) return;
  await supabase.auth.signOut();
  _setAuthState({ user: null, profile: null });
  // Clear the local identity too, so the UI falls back to the sign-in panel.
  setState((s) => ({ ...s, nickname: null, dadType: 'casual' }));
}

/** Create/update the signed-in user's profile row and mirror it locally. */
export async function saveProfile(nickname: string, dadType: DadType): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured');
  const user = authState.user;
  if (!user) throw new Error('Not signed in');
  const { error } = await supabase
    .from('profiles')
    .upsert({ id: user.id, nickname, dad_type: dadType }, { onConflict: 'id' });
  if (error) throw error;
  _setAuthState({ profile: { nickname, dadType } });
  setState((s) => ({ ...s, nickname, dadType }));
}
