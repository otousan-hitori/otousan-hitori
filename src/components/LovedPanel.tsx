import { useEffect, useRef, useState } from 'react';
import type { LovedCategory } from '../types';
import { LOVED_LABELS, LOVED_TITLES, PREFECTURES, lovedLine } from '../data';
import { deleteMedia, loadMedia, saveMedia, type StoredMedia } from '../idb';
import { setState, uid, useAppState } from '../store';
import { useSpeechInput } from '../useSpeech';
import PotKun from './PotKun';

const CATEGORIES: LovedCategory[] = ['mother', 'father', 'child', 'lover', 'friend'];

// NOTE (Phase 2): beloved media (photos/videos) stays in IndexedDB on this
// device — it is NOT uploaded. The private Supabase Storage bucket
// 'beloved-media' (see supabase/schema.sql) is reserved for the next step,
// when media moves to the cloud. Profiles and one-line messages already sync
// via the beloved_people / beloved_messages tables (see src/sync.ts).
export default function LovedPanel() {
  const state = useAppState();
  const [cat, setCat] = useState<LovedCategory>('mother');
  const [mediaUrl, setMediaUrl] = useState<string | null>(null);
  const [mediaKind, setMediaKind] = useState<'image' | 'video' | null>(null);
  const [visiting, setVisiting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const profile = state.lovedProfiles[cat];
  const feeling = state.lovedFeelings[cat];
  const messages = state.lovedMessages[cat];

  useEffect(() => {
    let url: string | null = null;
    let cancelled = false;
    loadMedia(`loved-${cat}`)
      .then((m: StoredMedia | null) => {
        if (cancelled || !m) {
          if (!cancelled) {
            setMediaUrl(null);
            setMediaKind(null);
          }
          return;
        }
        url = URL.createObjectURL(m.blob);
        setMediaUrl(url);
        setMediaKind(m.kind);
      })
      .catch(() => {
        setMediaUrl(null);
        setMediaKind(null);
      });
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [cat]);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    const kind = file.type.startsWith('video/') ? 'video' : 'image';
    await saveMedia(`loved-${cat}`, { blob: file, kind, name: file.name });
    const m = await loadMedia(`loved-${cat}`);
    if (m) {
      setMediaUrl(URL.createObjectURL(m.blob));
      setMediaKind(m.kind);
    }
  };

  const removeMedia = async () => {
    await deleteMedia(`loved-${cat}`);
    setMediaUrl(null);
    setMediaKind(null);
  };

  const visit = () => {
    const line = lovedLine(cat, {
      prefecture: profile.prefecture,
      callName: profile.callName,
      feeling,
      seed: uid(),
      recent: messages.map((m) => m.text),
      phrases: profile.phrases,
    });
    setState((s) => ({
      ...s,
      lovedMessages: {
        ...s.lovedMessages,
        [cat]: [{ id: uid(), text: line, createdAt: Date.now() }, ...s.lovedMessages[cat]],
      },
    }));
    setVisiting(true);
  };

  const speech = useSpeechInput((t) =>
    setState((s) => ({ ...s, lovedFeelings: { ...s.lovedFeelings, [cat]: (feeling + t).slice(0, 300) } }))
  );

  return (
    <section className="panel">
      <h2>
        <span className="badge">🌸</span> 好きだった人に会いにいく
      </h2>
      <p className="hint" style={{ marginTop: 0 }}>
        会いたい人の写真・動画をこの端末の中だけに置いておけます。広場に出ることはありません。
      </p>
      <div className="chip-row" style={{ marginBottom: 14 }}>
        {CATEGORIES.map((c) => (
          <button key={c} className={`chip ${cat === c ? 'active' : ''}`} onClick={() => { setCat(c); setVisiting(false); }}>
            {LOVED_LABELS[c]}
          </button>
        ))}
      </div>

      <h3 style={{ margin: '4px 0 10px' }}>{LOVED_TITLES[cat]}</h3>

      <div className="loved-stage">
        {mediaUrl && mediaKind === 'image' && <img src={mediaUrl} alt={`${LOVED_LABELS[cat]}の写真`} />}
        {mediaUrl && mediaKind === 'video' && <video src={mediaUrl} controls playsInline />}
        {!mediaUrl && (
          <div className="placeholder">
            <PotKun size={72} />
            <p style={{ margin: '6px 0 0' }}>
              まだ写真・動画がありません。
              <br />
              下のボタンから読み込んでください。
            </p>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
        <input
          ref={fileRef}
          type="file"
          accept="image/*,video/*"
          style={{ display: 'none' }}
          onChange={(e) => onFile(e.target.files?.[0])}
        />
        <button className="btn small ghost" onClick={() => fileRef.current?.click()}>
          📷 写真・動画を読み込む
        </button>
        {mediaUrl && (
          <button className="btn small ghost" onClick={removeMedia}>
            削除する
          </button>
        )}
      </div>

      <div className="field">
        <label htmlFor="loved-pref">あなたの出身地（都道府県）</label>
        <select
          id="loved-pref"
          className="select"
          value={profile.prefecture}
          onChange={(e) =>
            setState((s) => ({
              ...s,
              lovedProfiles: { ...s.lovedProfiles, [cat]: { ...profile, prefecture: e.target.value } },
            }))
          }
        >
          <option value="">選んでください</option>
          {PREFECTURES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <p className="hint">お母さんの言葉は、出身地の言葉づかいになります。</p>
      </div>
      <div className="field">
        <label htmlFor="loved-name">呼んでほしい下の名前</label>
        <input
          id="loved-name"
          className="input"
          placeholder="例：大祐"
          maxLength={20}
          value={profile.callName}
          onChange={(e) =>
            setState((s) => ({
              ...s,
              lovedProfiles: { ...s.lovedProfiles, [cat]: { ...profile, callName: e.target.value } },
            }))
          }
        />
      </div>
      <div className="field">
        <label htmlFor="loved-phrases">その人がよく言っていた言葉・口ぐせ（任意）</label>
        <textarea
          id="loved-phrases"
          className="textarea"
          rows={3}
          maxLength={500}
          placeholder={'1行に1つ書いてください\n例：なんとかなるさ'}
          value={profile.phrases}
          onChange={(e) =>
            setState((s) => ({
              ...s,
              lovedProfiles: { ...s.lovedProfiles, [cat]: { ...profile, phrases: e.target.value } },
            }))
          }
        />
        <p className="hint">登録すると、返信の言い回しにその人の言葉が織り込まれます。</p>
      </div>
      <div className="field">
        <label htmlFor="loved-feeling">伝えたいこと（任意）</label>
        <div style={{ display: 'flex', gap: 8 }}>
          <input
            id="loved-feeling"
            className="input"
            placeholder="今の気持ちをひとこと"
            maxLength={300}
            value={feeling}
            onChange={(e) =>
              setState((s) => ({ ...s, lovedFeelings: { ...s.lovedFeelings, [cat]: e.target.value } }))
            }
          />
          {speech.supported && (
            <button type="button" className={`btn small ${speech.listening ? '' : 'ghost'}`} onClick={speech.listening ? speech.stop : speech.start}>
              🎤
            </button>
          )}
        </div>
        {speech.error && <p className="error-note">{speech.error}</p>}
      </div>

      <div style={{ textAlign: 'center', margin: '14px 0' }}>
        <button className="btn" onClick={visit}>
          {LOVED_TITLES[cat]}
        </button>
      </div>

      {visiting && messages.length > 0 && (
        <div className="bubble rose" style={{ marginBottom: 16 }}>
          {messages[0].text}
        </div>
      )}
      <p className="ai-note">
        ※ 写真・動画は、あなたが読み込んだものをそのまま表示しています（姿を新しく作ることはしません）。
        ひと言は、面影に寄せてAIが紡ぐ言葉です。
      </p>

      {messages.length > 0 && (
        <div style={{ marginTop: 14 }}>
          <h3 style={{ margin: '0 0 8px' }}>これまでのひと言</h3>
          {messages.map((m) => (
            <div key={m.id} className="bubble" style={{ marginBottom: 14 }}>
              {m.text}
              <div className="post-meta">{new Date(m.createdAt).toLocaleString('ja-JP')}</div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
