import { useState } from 'react';
import type { DadType } from '../types';
import { DAD_TYPES } from '../data';
import { saveProfile, signIn, signUp, useAuthState } from '../auth';

// Shown instead of the local nickname login when Supabase is configured
// (see src/supabase.ts). Email + password auth via Supabase Auth, with the
// nickname / dad type stored in the `profiles` table.

function DadTypeSelect({
  id,
  value,
  onChange,
}: {
  id: string;
  value: DadType;
  onChange: (v: DadType) => void;
}) {
  return (
    <select id={id} className="select" value={value} onChange={(e) => onChange(e.target.value as DadType)}>
      {DAD_TYPES.map((d) => (
        <option key={d.key} value={d.key}>
          {d.label}
        </option>
      ))}
    </select>
  );
}

function ProfileSetup() {
  const [nickname, setNickname] = useState('');
  const [dadType, setDadType] = useState<DadType>('casual');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!nickname.trim() || busy) return;
    setBusy(true);
    setError('');
    try {
      await saveProfile(nickname.trim(), dadType);
    } catch (e) {
      setError(e instanceof Error ? e.message : '保存に失敗しました');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="panel">
      <h2>
        <span className="badge">✎</span> プロフィールを決めてください
      </h2>
      <p className="hint" style={{ marginTop: 0 }}>
        本名は要りません。ニックネームと、あなたのお父さんタイプを選んでください。
      </p>
      <div className="field">
        <label htmlFor="profile-nickname">ニックネーム</label>
        <input
          id="profile-nickname"
          className="input"
          placeholder="ニックネーム（例：たろう）"
          value={nickname}
          maxLength={20}
          onChange={(e) => setNickname(e.target.value)}
        />
      </div>
      <div className="field">
        <label htmlFor="profile-dadtype">お父さんタイプ</label>
        <DadTypeSelect id="profile-dadtype" value={dadType} onChange={setDadType} />
      </div>
      {error && <p className="error-note">{error}</p>}
      <button className="btn" disabled={!nickname.trim() || busy} onClick={submit}>
        {busy ? '保存中…' : 'はじめる'}
      </button>
    </section>
  );
}

export default function AuthPanel() {
  const { ready, user, profile } = useAuthState();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  if (!ready) {
    return (
      <section className="panel">
        <p className="hint">読み込み中…</p>
      </section>
    );
  }

  if (user) {
    // Signed in but no profile row yet -> ask for nickname / dad type.
    if (!profile) return <ProfileSetup />;
    return null;
  }

  const submit = async () => {
    if (busy) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      if (mode === 'signup') {
        const { needsEmailConfirm } = await signUp(email.trim(), password);
        if (needsEmailConfirm) {
          setNotice(
            '確認メールを送りました。メール内のリンクを開いて登録を完了してから、ログインしてください。'
          );
          setMode('signin');
        }
        // If a session was issued immediately, the profile setup appears.
      } else {
        await signIn(email.trim(), password);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'うまくいきませんでした');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="panel">
      <h2>
        <span className="badge">✎</span> {mode === 'signup' ? '新規登録' : 'ログイン'}
      </h2>
      <p className="hint" style={{ marginTop: 0 }}>
        メールアドレスとパスワードで参加します。ニックネームは登録のあとで決められます（本名は要りません）。
      </p>
      <div className="field">
        <label htmlFor="auth-email">メールアドレス</label>
        <input
          id="auth-email"
          className="input"
          type="email"
          autoComplete="email"
          placeholder="メールアドレス"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <div className="field">
        <label htmlFor="auth-password">パスワード</label>
        <div className="password-row">
          <input
            id="auth-password"
            className="input"
            type={showPassword ? 'text' : 'password'}
            autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
            placeholder="パスワード"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') void submit();
            }}
          />
          <button
            type="button"
            className="btn small ghost"
            aria-pressed={showPassword}
            onClick={() => setShowPassword((v) => !v)}
          >
            {showPassword ? '隠す' : '表示する'}
          </button>
        </div>
      </div>
      {error && <p className="error-note">{error}</p>}
      {notice && <p className="hint">{notice}</p>}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <button className="btn" disabled={!email.trim() || !password || busy} onClick={submit}>
          {busy ? '処理中…' : mode === 'signup' ? '登録する' : 'ログインする'}
        </button>
        <button
          type="button"
          className="btn small ghost"
          onClick={() => {
            setMode(mode === 'signup' ? 'signin' : 'signup');
            setError('');
            setNotice('');
          }}
        >
          {mode === 'signup' ? 'アカウントがある方はこちら（ログイン）' : 'はじめての方はこちら（新規登録）'}
        </button>
      </div>
    </section>
  );
}
