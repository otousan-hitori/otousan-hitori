import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Supabase is wired in only when both env vars are present (see .env.example).
// Without them the app runs fully standalone on localStorage / IndexedDB,
// exactly as in Phase 1.
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseEnabled: boolean = Boolean(url && anonKey);

export const supabase: SupabaseClient | null = isSupabaseEnabled
  ? createClient(url as string, anonKey as string)
  : null;
