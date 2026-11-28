import { supabase, isSupabaseEnabled } from './supabase';
import { _setAuthState, getAuthState } from './auth';
import { getState, setState, subscribeStore, uid } from './store';
import type { DadType, LovedCategory, Post } from './types';

// ---------------------------------------------------------------------------
// Supabase sync layer (Phase 2).
//
// The UI keeps reading/writing the local store (src/store.ts) exactly as in
// Phase 1. This module mirrors that store to Supabase when it is configured:
//   - on start / sign-in it hydrates the local store from the DB, and
//   - it watches local changes and pushes the differences (new posts,
//     comments, reaction/support toggles, condition upserts, beloved
//     profile/message sync).
// When Supabase is not configured, initSync() is a no-op and nothing here
// runs. Sync failures are logged and never break the local app.
// ---------------------------------------------------------------------------

const DAD_TYPES: DadType[] = ['suit', 'apron', 'casual', 'work', 'childcare'];
const LOVED_CATEGORIES: LovedCategory[] = ['mother', 'father', 'child', 'lover', 'friend'];
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isUuid(id: string): boolean {
  return UUID_RE.test(id);
}

function asDadType(v: unknown): DadType {
  return DAD_TYPES.includes(v as DadType) ? (v as DadType) : 'casual';
}

function clone<T>(v: T): T {
  return JSON.parse(JSON.stringify(v)) as T;
}

/** Stable per-device key used for reactions/supports while signed out. */
function deviceKey(): string {
  const KEY = 'ofu-device-key';
  try {
    let k = localStorage.getItem(KEY);
    if (!k) {
      k = `device-${uid()}`;
      localStorage.setItem(KEY, k);
    }
    return k;
  } catch {
    return 'device-ephemeral';
  }
}

function currentUserId(): string | null {
  return getAuthState().user?.id ?? null;
}

function currentUserKey(): string {
  return currentUserId() ?? deviceKey();
}

// --- sync bookkeeping -------------------------------------------------------

/** Post ids that exist in the DB. */
const remotePostIds = new Set<string>();
/** Comment ids already pushed (or loaded from the DB). */
const syncedCommentIds = new Set<string>();
/** Beloved message ids already pushed (or loaded from the DB). */
const syncedMessageIds = new Set<string>();
/** Last synced copy of each remote post, for reaction/support diffs. */
const prevPosts = new Map<string, Post>();
/** Last synced condition values by date. */
const prevConditions = new Map<string, number>();
/** Last synced beloved profile JSON per category. */
const prevLovedProfiles = new Map<LovedCategory, string>();

let hydrating = false;

function resetDiffBaselines() {
  prevPosts.clear();
  for (const p of getState().posts) {
    if (remotePostIds.has(p.id)) prevPosts.set(p.id, clone(p));
    for (const c of p.comments) syncedCommentIds.add(c.id);
  }
  prevConditions.clear();
  for (const c of getState().conditions) prevConditions.set(c.date, c.value);
  prevLovedProfiles.clear();
  for (const cat of LOVED_CATEGORIES) {
    prevLovedProfiles.set(cat, JSON.stringify(getState().lovedProfiles[cat]));
    for (const m of getState().lovedMessages[cat]) syncedMessageIds.add(m.id);
  }
}

// --- DB row shapes ----------------------------------------------------------

interface PostRow {
  id: string;
  author_id: string | null;
  author_name: string;
  dad_type: string;
  category: string;
  body: string;
  ai_reply: string;
  is_public: boolean;
  is_anonymous: boolean;
  created_at: string;
}

interface CommentRow {
  id: string;
  post_id: string;
  author_name: string;
  dad_type: string;
  body: string;
  created_at: string;
}

interface ReactionRow {
  post_id: string;
  user_key: string;
  kind: string;
  emoji: string;
}

// --- loading (DB -> local store) ---------------------------------------------

async function loadPlaza() {
  if (!supabase) return;
  try {
    const userId = currentUserId();
    const { data: publicRows, error } = await supabase
      .from('posts')
      .select('*')
      .eq('is_public', true)
      .order('created_at', { ascending: false })
      .limit(100);
    if (error) throw error;

    const rowsById = new Map<string, PostRow>();
    for (const r of (publicRows ?? []) as PostRow[]) rowsById.set(r.id, r);

    if (userId) {
      const { data: ownRows } = await supabase
        .from('posts')
        .select('*')
        .eq('author_id', userId)
        .order('created_at', { ascending: false })
        .limit(100);
      for (const r of (ownRows ?? []) as PostRow[]) rowsById.set(r.id, r);
    }

    const rows = [...rowsById.values()].sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
    const ids = rows.map((r) => r.id);
    const userKey = currentUserKey();

    let commentRows: CommentRow[] = [];
    let reactionRows: ReactionRow[] = [];
    let supportRows: { post_id: string; user_key: string }[] = [];
    if (ids.length > 0) {
      const [c, r, s] = await Promise.all([
        supabase.from('comments').select('*').in('post_id', ids).order('created_at', { ascending: true }),
        supabase.from('reactions').select('post_id, user_key, kind, emoji').in('post_id', ids),
        supabase.from('supports').select('post_id, user_key').in('post_id', ids),
      ]);
      commentRows = (c.data ?? []) as CommentRow[];
      reactionRows = (r.data ?? []) as ReactionRow[];
      supportRows = (s.data ?? []) as { post_id: string; user_key: string }[];
    }

    const remotePosts: Post[] = rows.map((row) => {
      const comments = commentRows
        .filter((c) => c.post_id === row.id)
        .map((c) => ({
          id: c.id,
          author: c.author_name,
          text: c.body,
          createdAt: Date.parse(c.created_at),
        }));
      const rels = reactionRows.filter((r) => r.post_id === row.id);
      const reactions: Record<string, number> = {};
      let wakaru = 0;
      const myReactions: string[] = [];
      let wakaruByMe = false;
      for (const r of rels) {
        if (r.kind === 'wakaru') {
          wakaru += 1;
          if (r.user_key === userKey) wakaruByMe = true;
        } else {
          reactions[r.emoji] = (reactions[r.emoji] ?? 0) + 1;
          if (r.user_key === userKey && !myReactions.includes(r.emoji)) myReactions.push(r.emoji);
        }
      }
      const sups = supportRows.filter((s) => s.post_id === row.id);
      return {
        id: row.id,
        author: row.author_name,
        anonymous: row.is_anonymous,
        mine: userId !== null && row.author_id === userId,
        dadType: asDadType(row.dad_type),
        category: row.category as Post['category'],
        text: row.body,
        aiReply: row.ai_reply,
        isPublic: row.is_public,
        comments,
        wakaru,
        wakaruByMe,
        reactions,
        myReactions,
        supports: sups.length,
        supportedByMe: sups.some((s) => s.user_key === userKey),
        createdAt: Date.parse(row.created_at),
      };
    });

    hydrating = true;
    try {
      // Keep posts created locally that have not been pushed yet.
      const pending = getState().posts.filter((p) => p.mine && !isUuid(p.id));
      const merged = [...pending, ...remotePosts].sort((a, b) => b.createdAt - a.createdAt);
      remotePostIds.clear();
      for (const p of remotePosts) remotePostIds.add(p.id);
      setState((s) => ({ ...s, posts: merged }));
      resetDiffBaselines();
    } finally {
      hydrating = false;
    }
  } catch (e) {
    console.warn('[sync] loadPlaza failed; keeping local data', e);
  }
}

async function loadProfileAndUserData(userId: string) {
  if (!supabase) return;
  try {
    const { data: profileRow } = await supabase
      .from('profiles')
      .select('nickname, dad_type')
      .eq('id', userId)
      .maybeSingle();

    hydrating = true;
    try {
      if (profileRow) {
        const profile = {
          nickname: profileRow.nickname as string,
          dadType: asDadType(profileRow.dad_type),
        };
        _setAuthState({ profile });
        setState((s) => ({ ...s, nickname: profile.nickname, dadType: profile.dadType }));
      } else {
        _setAuthState({ profile: null });
      }

      const [conds, people, msgs] = await Promise.all([
        supabase.from('conditions').select('date, value').eq('user_id', userId),
        supabase.from('beloved_people').select('category, prefecture, first_name').eq('user_id', userId),
        supabase
          .from('beloved_messages')
          .select('id, category, body, created_at')
          .eq('user_id', userId)
          .order('created_at', { ascending: false })
          .limit(200),
      ]);

      if (conds.data) {
        const conditions = (conds.data as { date: string; value: number }[]).map((r) => ({
          date: r.date,
          value: r.value,
        }));
        setState((s) => ({ ...s, conditions }));
      }
      if (people.data) {
        setState((s) => {
          const lovedProfiles = { ...s.lovedProfiles };
          for (const r of people.data as {
            category: string;
            prefecture: string;
            first_name: string;
            phrases?: string;
          }[]) {
            if (LOVED_CATEGORIES.includes(r.category as LovedCategory)) {
              lovedProfiles[r.category as LovedCategory] = {
                prefecture: r.prefecture ?? '',
                callName: r.first_name ?? '',
                phrases: r.phrases ?? '',
              };
            }
          }
          return { ...s, lovedProfiles };
        });
      }
      if (msgs.data) {
        setState((s) => {
          const lovedMessages = { ...s.lovedMessages };
          for (const cat of LOVED_CATEGORIES) lovedMessages[cat] = [];
          for (const r of msgs.data as { id: string; category: string; body: string; created_at: string }[]) {
            if (LOVED_CATEGORIES.includes(r.category as LovedCategory)) {
              lovedMessages[r.category as LovedCategory].push({
                id: r.id,
                text: r.body,
                createdAt: Date.parse(r.created_at),
              });
            }
          }
          return { ...s, lovedMessages };
        });
      }
      resetDiffBaselines();
    } finally {
      hydrating = false;
    }
  } catch (e) {
    console.warn('[sync] loadProfileAndUserData failed; keeping local data', e);
  }
}

// --- pushing (local store -> DB) ----------------------------------------------

async function insertPost(post: Post): Promise<string | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('posts')
    .insert({
      author_id: currentUserId(),
      author_name: post.author,
      dad_type: post.dadType,
      category: post.category,
      body: post.text,
      ai_reply: post.aiReply,
      is_public: post.isPublic,
      is_anonymous: post.anonymous,
    })
    .select('id')
    .single();
  if (error) {
    console.warn('[sync] insertPost failed', error);
    return null;
  }
  return (data as { id: string }).id;
}

async function pushDiffs() {
  if (!supabase || hydrating) return;
  try {
    // 1) New posts first, so comments/reactions can reference the real ids.
    const idMap = new Map<string, string>();
    for (const post of getState().posts) {
      if (post.mine && !isUuid(post.id) && !remotePostIds.has(post.id)) {
        const remoteId = await insertPost(post);
        if (remoteId) {
          idMap.set(post.id, remoteId);
          remotePostIds.add(remoteId);
        }
      }
    }
    if (idMap.size > 0) {
      hydrating = true;
      try {
        setState((s) => ({
          ...s,
          posts: s.posts.map((p) => (idMap.has(p.id) ? { ...p, id: idMap.get(p.id) as string } : p)),
        }));
      } finally {
        hydrating = false;
      }
    }

    const userKey = currentUserKey();
    const userId = currentUserId();

    // 2) Comments, reactions, supports on posts that exist remotely.
    for (const post of getState().posts) {
      if (!remotePostIds.has(post.id)) continue;

      for (const c of post.comments) {
        if (syncedCommentIds.has(c.id)) continue;
        const { error } = await supabase.from('comments').insert({
          post_id: post.id,
          author_name: c.author,
          // Only the current user's comments are ever pushed, so their own
          // dad type is the right one here.
          dad_type: getState().dadType,
          body: c.text,
        });
        if (error) console.warn('[sync] insertComment failed', error);
        else syncedCommentIds.add(c.id);
      }

      const prev = prevPosts.get(post.id);
      const prevWakaru = prev?.wakaruByMe ?? false;
      if (post.wakaruByMe !== prevWakaru) {
        if (post.wakaruByMe) {
          await supabase
            .from('reactions')
            .insert({ post_id: post.id, user_key: userKey, kind: 'wakaru', emoji: '' });
        } else {
          await supabase
            .from('reactions')
            .delete()
            .eq('post_id', post.id)
            .eq('user_key', userKey)
            .eq('kind', 'wakaru');
        }
      }
      const prevEmojis = new Set(prev?.myReactions ?? []);
      for (const e of post.myReactions) {
        if (!prevEmojis.has(e)) {
          await supabase
            .from('reactions')
            .insert({ post_id: post.id, user_key: userKey, kind: 'emoji', emoji: e });
        }
      }
      for (const e of prevEmojis) {
        if (!post.myReactions.includes(e)) {
          await supabase
            .from('reactions')
            .delete()
            .eq('post_id', post.id)
            .eq('user_key', userKey)
            .eq('kind', 'emoji')
            .eq('emoji', e);
        }
      }

      const prevSup = prev?.supportedByMe ?? false;
      if (post.supportedByMe !== prevSup) {
        if (post.supportedByMe) {
          await supabase.from('supports').insert({ post_id: post.id, user_key: userKey });
        } else {
          await supabase.from('supports').delete().eq('post_id', post.id).eq('user_key', userKey);
        }
      }

      prevPosts.set(post.id, clone(post));
    }

    // 3) Per-user data only syncs while signed in.
    if (userId) {
      for (const c of getState().conditions) {
        if (prevConditions.get(c.date) === c.value) continue;
        const { error } = await supabase
          .from('conditions')
          .upsert({ user_id: userId, date: c.date, value: c.value }, { onConflict: 'user_id,date' });
        if (error) console.warn('[sync] upsertCondition failed', error);
        else prevConditions.set(c.date, c.value);
      }

      for (const cat of LOVED_CATEGORIES) {
        const profile = getState().lovedProfiles[cat];
        const key = JSON.stringify(profile);
        if (prevLovedProfiles.get(cat) !== key) {
          const { error } = await supabase.from('beloved_people').upsert(
            {
              user_id: userId,
              category: cat,
              prefecture: profile.prefecture,
              first_name: profile.callName,
              phrases: profile.phrases,
            },
            { onConflict: 'user_id,category' }
          );
          if (error) console.warn('[sync] upsertBelovedPerson failed', error);
          else prevLovedProfiles.set(cat, key);
        }
        for (const m of getState().lovedMessages[cat]) {
          if (syncedMessageIds.has(m.id)) continue;
          const { error } = await supabase
            .from('beloved_messages')
            .insert({ user_id: userId, category: cat, body: m.text });
          if (error) console.warn('[sync] insertBelovedMessage failed', error);
          else syncedMessageIds.add(m.id);
        }
      }
    }
  } catch (e) {
    console.warn('[sync] pushDiffs failed', e);
  }
}

// --- wiring ---------------------------------------------------------------------

let started = false;
let debounceTimer: ReturnType<typeof setTimeout> | null = null;
let pushQueue: Promise<void> = Promise.resolve();
let lastUserId: string | null | undefined = undefined;

function schedulePush() {
  if (hydrating) return;
  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    pushQueue = pushQueue.then(() => pushDiffs());
  }, 700);
}

async function handleSession(user: { id: string; email?: string } | null) {
  const userId = user?.id ?? null;
  if (lastUserId === userId) {
    _setAuthState({ ready: true });
    return;
  }
  lastUserId = userId;
  if (!user) {
    _setAuthState({ ready: true, user: null, profile: null });
    // Refresh the plaza so own private posts / mine flags don't linger.
    void loadPlaza();
    return;
  }
  _setAuthState({ ready: true, user: { id: user.id, email: user.email ?? '' } });
  await loadProfileAndUserData(user.id);
  await loadPlaza();
}

export function initSync() {
  if (started || !isSupabaseEnabled || !supabase) return;
  started = true;

  // Baseline = whatever is local right now, so pre-existing local data is
  // not mistaken for new changes. Plaza rows replace the seed posts below.
  resetDiffBaselines();
  subscribeStore(schedulePush);

  void loadPlaza();
  void supabase.auth.getSession().then(({ data }) => {
    void handleSession(data.session?.user ?? null);
  });
  supabase.auth.onAuthStateChange((_event, session) => {
    void handleSession(session?.user ?? null);
  });
}
