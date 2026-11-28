import { useState } from 'react';
import PotKun from './PotKun';
import DadIcon from './DadIcon';
import AuthPanel from './AuthPanel';
import { DAD_TYPES } from '../data';
import { isSupabaseEnabled } from '../supabase';
import { setState, useAppState } from '../store';

export const OPENING_TEXT = `お父さんになってから時はすぎ、色々あった中、今でも頑張ってるあなたは立派です。
でも、あなたもかつて子どもで、好きな事に夢中になっていた日々もありました。
家族の事を考えて、精一杯頑張っているお父さん。無理はしないでください。どんな道で続いています。自分を大切に、一度きりなんだから。`;

export function OpeningPanel() {
  return (
    <section className="panel warm">
      <h2>
        <span className="badge">✿</span> 頑張っているあなたへ
      </h2>
      <div className="bubble no-tail">
        <p className="opening-text" style={{ margin: 0 }}>
          {OPENING_TEXT}
        </p>
      </div>
      <p className="opening-sub">お父さんのための、小さな居場所です。</p>
    </section>
  );
}

export function LoginPanel() {
  // With Supabase configured, participation is email+password auth plus a
  // profiles-table nickname (see AuthPanel). Otherwise the Phase 1 local
  // nickname login below is used, unchanged.
  if (isSupabaseEnabled) return <AuthPanel />;
  return <LocalLoginPanel />;
}

function LocalLoginPanel() {
  const { nickname } = useAppState();
  const [draft, setDraft] = useState('');
  if (nickname) return null;
  return (
    <section className="panel">
      <h2>
        <span className="badge">✎</span> ニックネームで参加
      </h2>
      <p className="hint" style={{ marginTop: 0 }}>
        本名は要りません。ニックネームはこの端末の中だけに保存されます。
      </p>
      <div className="login-box">
        <input
          className="input"
          placeholder="ニックネーム（例：たろう）"
          value={draft}
          maxLength={20}
          onChange={(e) => setDraft(e.target.value)}
        />
        <button
          className="btn"
          disabled={!draft.trim()}
          onClick={() => setState((s) => ({ ...s, nickname: draft.trim() }))}
        >
          はじめる
        </button>
      </div>
    </section>
  );
}

export function MidlifePanel() {
  return (
    <section className="panel">
      <h2>
        <span className="badge">🌅</span> 人生の変わり目にいるあなたへ
      </h2>
      <p>
        40代・50代になると、仕事の役割の変化、親の介護、子どもの成長や巣立ち、夫婦関係の変化など、
        環境が大きく変わることが重なります。その時期に感じる焦りや不安は
        「ミッドライフクライシス（中年の危機）」とも呼ばれ、多くの人が通る道です。
      </p>
      <div className="bubble green" style={{ marginBottom: 0 }}>
        離婚のこと、親の介護、仕事と役割の変化、これからの人生への不安。
        投稿のカテゴリーに用意しました。答えが出なくても大丈夫。
        同じ変わり目にいるお父さん同士で、気持ちを聞き合う場所です。
      </div>
    </section>
  );
}

export function SupportersPanel() {
  return (
    <section className="panel">
      <h2>
        <span className="badge">💪</span> お父さん応援団
      </h2>
      <div className="supporters">
        {DAD_TYPES.map((d, i) => (
          <figure className="supporter" key={d.key} style={{ margin: 0 }}>
            <DadIcon type={d.key} size={58} face={i % 2 === 0 ? 'happy' : 'normal'} />
            <figcaption>{d.label}</figcaption>
          </figure>
        ))}
        <figure className="supporter" style={{ margin: 0 }}>
          <PotKun size={58} />
          <figcaption>ポットくん</figcaption>
        </figure>
      </div>
      <div className="bubble green" style={{ marginTop: 12, marginBottom: 0 }}>
        つらいときは、みんなで支えます。ひとりで抱え込まないでくださいね。
      </div>
    </section>
  );
}
