import { useState } from 'react';
import type { Post, PostCategory } from '../types';
import DadIcon from './DadIcon';
import PotKun from './PotKun';
import { pickAiReply } from '../data';
import { setState, uid, useAppState } from '../store';
import { useSpeechInput } from '../useSpeech';

const CATEGORIES: PostCategory[] = [
  '日々の気持ち',
  '家庭環境の相談',
  '離婚のこと',
  '親の介護',
  '仕事と役割の変化',
  '中年の不安',
];
const EMOJIS = ['💪', '☕', '👏', '🥹'];

function MicButton({ onText }: { onText: (t: string) => void }) {
  const speech = useSpeechInput(onText);
  if (!speech.supported) return null;
  return (
    <>
      <button
        type="button"
        className={`btn small ${speech.listening ? '' : 'ghost'}`}
        onClick={speech.listening ? speech.stop : speech.start}
        aria-label="音声入力"
      >
        🎤 {speech.listening ? '聞き取り中…' : '音声入力'}
      </button>
      {speech.error && <span className="error-note">{speech.error}</span>}
    </>
  );
}

export function PostForm() {
  const { nickname, dadType } = useAppState();
  const [text, setText] = useState('');
  const [category, setCategory] = useState<PostCategory>('日々の気持ち');
  const [isPublic, setIsPublic] = useState(true);
  const [anonymous, setAnonymous] = useState(false);

  if (!nickname) {
    return (
      <section className="panel">
        <h2>
          <span className="badge">✎</span> 今の気持ち
        </h2>
        <p className="hint">投稿するには、上の「ニックネームで参加」から名前を決めてください。</p>
      </section>
    );
  }

  const submit = () => {
    const body = text.trim();
    if (!body) return;
    const id = uid();
    const post: Post = {
      id,
      author: anonymous ? '匿名のお父さん' : nickname,
      anonymous,
      mine: true,
      dadType,
      category,
      text: body,
      aiReply: pickAiReply(body, category, id),
      isPublic,
      comments: [],
      wakaru: 0,
      wakaruByMe: false,
      reactions: {},
      myReactions: [],
      supports: 0,
      supportedByMe: false,
      createdAt: Date.now(),
    };
    setState((s) => ({ ...s, posts: [post, ...s.posts] }));
    setText('');
  };

  return (
    <section className="panel">
      <h2>
        <span className="badge">✎</span> 今の気持ち
      </h2>
      <div className="field">
        <label htmlFor="post-category">カテゴリー</label>
        <select
          id="post-category"
          className="select"
          value={category}
          onChange={(e) => setCategory(e.target.value as PostCategory)}
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <textarea
          className="textarea"
          placeholder="今日あったこと、今の気持ちをそのままどうぞ"
          value={text}
          maxLength={1000}
          onChange={(e) => setText(e.target.value)}
        />
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <MicButton onText={(t) => setText((v) => (v + t).slice(0, 1000))} />
      </div>
      <div className="check-row">
        <label>
          <input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} />
          広場に表示する
        </label>
        <label>
          <input
            type="checkbox"
            checked={anonymous}
            disabled={!isPublic}
            onChange={(e) => setAnonymous(e.target.checked)}
          />
          匿名で投稿する（「匿名のお父さん」と表示されます）
        </label>
      </div>
      <button className="btn" disabled={!text.trim()} onClick={submit}>
        投稿する
      </button>
    </section>
  );
}

function CommentForm({ postId }: { postId: string }) {
  const { nickname } = useAppState();
  const [text, setText] = useState('');
  if (!nickname) return <p className="hint">コメントするにはニックネームが必要です。</p>;
  const submit = () => {
    const body = text.trim();
    if (!body) return;
    setState((s) => ({
      ...s,
      posts: s.posts.map((p) =>
        p.id === postId
          ? { ...p, comments: [...p.comments, { id: uid(), author: nickname, text: body, createdAt: Date.now() }] }
          : p
      ),
    }));
    setText('');
  };
  return (
    <div className="comment-form">
      <input
        className="input"
        placeholder="コメントを書く"
        value={text}
        maxLength={300}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') submit();
        }}
      />
      <MicButton onText={(t) => setText((v) => (v + t).slice(0, 300))} />
      <button className="btn small" disabled={!text.trim()} onClick={submit}>
        送る
      </button>
    </div>
  );
}

export function PostCard({ post }: { post: Post }) {
  const [showComments, setShowComments] = useState(false);
  const patch = (fn: (p: Post) => Post) =>
    setState((s) => ({ ...s, posts: s.posts.map((p) => (p.id === post.id ? fn(p) : p)) }));

  return (
    <article className="post-card">
      <div className="post-head">
        <DadIcon type={post.dadType} size={26} />
        <span className="post-author">{post.author}</span>
        <span className={`cat-tag ${post.category === '家庭環境の相談' ? 'consult' : ''}`}>{post.category}</span>
        <span className="post-meta">{new Date(post.createdAt).toLocaleString('ja-JP')}</span>
      </div>
      <div className="bubble no-tail" style={{ marginBottom: 12 }}>
        {post.text}
      </div>
      <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
        <PotKun size={34} />
        <div className="bubble blue" style={{ flex: 1, marginBottom: 4 }}>
          {post.aiReply}
        </div>
      </div>
      <div className="action-row">
        <button
          className={`action-btn ${post.wakaruByMe ? 'on' : ''}`}
          onClick={() =>
            patch((p) => ({ ...p, wakaru: p.wakaru + (p.wakaruByMe ? -1 : 1), wakaruByMe: !p.wakaruByMe }))
          }
        >
          🥹 わかる {post.wakaru > 0 && post.wakaru}
        </button>
        {EMOJIS.map((e) => (
          <button
            key={e}
            className={`action-btn ${post.myReactions.includes(e) ? 'on' : ''}`}
            onClick={() =>
              patch((p) => {
                const on = p.myReactions.includes(e);
                return {
                  ...p,
                  reactions: { ...p.reactions, [e]: Math.max(0, (p.reactions[e] ?? 0) + (on ? -1 : 1)) },
                  myReactions: on ? p.myReactions.filter((x) => x !== e) : [...p.myReactions, e],
                };
              })
            }
          >
            {e} {(post.reactions[e] ?? 0) > 0 && post.reactions[e]}
          </button>
        ))}
        <button
          className={`action-btn support ${post.supportedByMe ? 'on' : ''}`}
          onClick={() =>
            patch((p) => ({
              ...p,
              supports: p.supports + (p.supportedByMe ? -1 : 1),
              supportedByMe: !p.supportedByMe,
            }))
          }
        >
          🤲 支える {post.supports > 0 && post.supports}
        </button>
        <button className="action-btn" onClick={() => setShowComments((v) => !v)}>
          💬 コメント {post.comments.length > 0 && post.comments.length}
        </button>
      </div>
      {post.supports > 0 && (
        <p className="hint" style={{ marginBottom: 0 }}>
          {post.supports}人のお父さんが支えています。
        </p>
      )}
      {showComments && (
        <div className="comment-box">
          {post.comments.map((c) => (
            <div key={c.id} className="bubble green" style={{ marginBottom: 14 }}>
              <strong>{c.author}</strong>：{c.text}
            </div>
          ))}
          <CommentForm postId={post.id} />
        </div>
      )}
    </article>
  );
}

export function PlazaPanel() {
  const { posts } = useAppState();
  const publicPosts = posts.filter((p) => p.isPublic);
  return (
    <section>
      <div className="panel" style={{ paddingBottom: 6 }}>
        <h2>
          <span className="badge">🌳</span> みんなの広場
        </h2>
        <p className="hint" style={{ marginTop: 0 }}>
          ここがこの場所の中心です。お父さん同士で、「わかる」や「支える」、コメントで気持ちを置いていってください。AIもそっと寄り添います。
        </p>
      </div>
      {publicPosts.length === 0 && <p className="hint">まだ投稿がありません。</p>}
      {publicPosts.map((p) => (
        <PostCard key={p.id} post={p} />
      ))}
    </section>
  );
}

export function MyPostsPanel() {
  const { posts } = useAppState();
  const mine = posts.filter((p) => p.mine);
  if (mine.length === 0) return null;
  return (
    <section>
      <div className="panel" style={{ paddingBottom: 6 }}>
        <h2>
          <span className="badge">📖</span> あなたの投稿
        </h2>
      </div>
      {mine.map((p) => (
        <PostCard key={p.id} post={p} />
      ))}
    </section>
  );
}
