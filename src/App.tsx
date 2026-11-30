import { useEffect, useState } from 'react';
import PotKun from './components/PotKun';
import { LoginPanel, MidlifePanel, OpeningPanel, SupportersPanel } from './components/Panels';
import { MyPostsPanel, PlazaPanel, PostForm } from './components/Posts';
import ConditionPanel from './components/ConditionPanel';
import { ConsultPanel, HaikuWordsPanel, PhilosopherTodayPanel } from './components/WordsPanels';
import LovedPanel from './components/LovedPanel';
import { PrivacyPage, TermsPage } from './components/LegalPages';
import { setState, useAppState } from './store';
import { isSupabaseEnabled } from './supabase';
import { signOut } from './auth';

type Tab = 'home' | 'plaza' | 'condition' | 'words' | 'loved' | 'consult';
type View = Tab | 'terms' | 'privacy';

const TABS: { key: Tab; label: string; icon: string }[] = [
  { key: 'plaza', label: '広場', icon: '🌳' },
  { key: 'home', label: 'ホーム', icon: '🏠' },
  { key: 'condition', label: '今日の調子', icon: '🌡' },
  { key: 'words', label: '哲学者の言葉', icon: '📚' },
  { key: 'loved', label: '会いにいく', icon: '🌸' },
  { key: 'consult', label: '相談の入口', icon: '🧭' },
];

export default function App() {
  const { nickname } = useAppState();
  const [view, setView] = useState<View>('home');
  const [landed, setLanded] = useState(false);

  // 開いた瞬間に「今日の言葉」が見えるよう、最初はホームを開く。
  useEffect(() => {
    if (nickname && !landed) {
      setView('home');
      setLanded(true);
    }
  }, [nickname, landed]);

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="logo">
          <PotKun size={40} />
          お父さんもひとりの人間
        </div>
        {nickname && (
          <div className="user-chip">
            {nickname} さん
            <button
              className="action-btn"
              style={{ marginLeft: 8 }}
              onClick={() => {
                if (isSupabaseEnabled) {
                  void signOut();
                } else {
                  setState((s) => ({ ...s, nickname: null }));
                }
              }}
            >
              {isSupabaseEnabled ? 'サインアウト' : '名前を変える'}
            </button>
          </div>
        )}
      </header>

      <main>
        {view === 'terms' && <TermsPage />}
        {view === 'privacy' && <PrivacyPage />}
        {view === 'home' && (
          <>
            <OpeningPanel />
            <PhilosopherTodayPanel onMore={() => setView('words')} />
            <LoginPanel />
            <SupportersPanel />
            <MidlifePanel />
            <PostForm />
            <MyPostsPanel />
          </>
        )}
        {view === 'plaza' && <PlazaPanel />}
        {view === 'condition' && <ConditionPanel />}
        {view === 'words' && <HaikuWordsPanel />}
        {view === 'loved' && <LovedPanel />}
        {view === 'consult' && <ConsultPanel />}
      </main>

      <footer className="footer-links">
        <button onClick={() => setView('terms')}>利用規約</button>・
        <button onClick={() => setView('privacy')}>プライバシーポリシー</button>
        <div>© お父さんもひとりの人間</div>
      </footer>

      <nav className="tab-bar" aria-label="メインメニュー">
        <div className="tabs">
          {TABS.map((t) => (
            <button
              key={t.key}
              className={`tab-btn ${view === t.key ? 'active' : ''}`}
              onClick={() => setView(t.key)}
            >
              <span className="tab-icon">{t.icon}</span>
              {t.label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
