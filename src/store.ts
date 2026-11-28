import { useSyncExternalStore } from 'react';
import type { AppState, LovedCategory } from './types';
import { seedPosts } from './data';

const STORAGE_KEY = 'ofu-web-v1';

const emptyLoved = <T,>(make: () => T): Record<LovedCategory, T> => ({
  mother: make(),
  father: make(),
  child: make(),
  lover: make(),
  friend: make(),
});

function defaultState(): AppState {
  return {
    nickname: null,
    dadType: 'casual',
    posts: seedPosts(),
    conditions: [],
    lovedProfiles: emptyLoved(() => ({ prefecture: '', callName: '', phrases: '' })),
    lovedMessages: emptyLoved(() => []),
    lovedFeelings: emptyLoved(() => ''),
  };
}

function load(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const base = defaultState();
    // Older saves may lack newer fields (e.g. phrases) inside each profile.
    const lovedProfiles = { ...base.lovedProfiles };
    for (const cat of Object.keys(lovedProfiles) as LovedCategory[]) {
      lovedProfiles[cat] = { ...lovedProfiles[cat], ...(parsed.lovedProfiles?.[cat] ?? {}) };
    }
    return {
      ...base,
      ...parsed,
      lovedProfiles,
      lovedMessages: { ...base.lovedMessages, ...(parsed.lovedMessages ?? {}) },
      lovedFeelings: { ...base.lovedFeelings, ...(parsed.lovedFeelings ?? {}) },
    };
  } catch {
    return defaultState();
  }
}

let state: AppState = load();
const listeners = new Set<() => void>();

function emit() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // storage full / unavailable — keep running in memory
  }
  listeners.forEach((l) => l());
}

export function getState(): AppState {
  return state;
}

export function setState(updater: (prev: AppState) => AppState) {
  state = updater(state);
  emit();
}

/** Subscribe to state changes (used by the Supabase sync layer). */
export function subscribeStore(cb: () => void): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function useAppState(): AppState {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => state,
    () => state
  );
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

export function todayKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
