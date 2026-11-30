import { ENCOURAGING_WORDS, PHILOSOPHER_QUOTES } from '../data';

export function PhilosopherTodayPanel({ onMore }: { onMore: () => void }) {
  const dayIndex = Math.floor(Date.now() / 86400000) % PHILOSOPHER_QUOTES.length;
  const q = PHILOSOPHER_QUOTES[dayIndex];
  return (
    <section className="panel warm">
      <h2>
        <span className="badge">📚</span> 哲学者の言葉
      </h2>
      <div className="bubble haiku-item today">
        <span className="today-tag">今日の言葉</span>
        <div style={{ fontWeight: 700 }}>{q.text}</div>
        <div style={{ marginTop: 6, fontSize: '0.92em', lineHeight: 1.7, opacity: 0.88 }}>{q.note}</div>
        <div className="author">— {q.author}（{q.era}）</div>
      </div>
      <button className="action-btn" onClick={onMore}>
        ほかの言葉も見る
      </button>
    </section>
  );
}

export function HaikuWordsPanel() {
  const dayIndex = Math.floor(Date.now() / 86400000) % PHILOSOPHER_QUOTES.length;
  return (
    <section>
      <div className="panel">
        <h2>
          <span className="badge">📚</span> 哲学者の言葉
        </h2>
        <p className="hint">
          人生とは、人間とは。昔の人も今の人も、分け隔てなく、同じ問いを考えてきました。
        </p>
        {PHILOSOPHER_QUOTES.map((q, i) => (
          <div key={i} className={`bubble haiku-item ${i % 2 === 1 ? 'right' : ''} ${i === dayIndex ? 'today' : ''}`}>
            {i === dayIndex && <span className="today-tag">今日の言葉</span>}
            <div style={{ fontWeight: 700 }}>{q.text}</div>
            <div style={{ marginTop: 6, fontSize: '0.92em', lineHeight: 1.7, opacity: 0.88 }}>{q.note}</div>
            <div className="author">— {q.author}（{q.era}）</div>
          </div>
        ))}
      </div>
      <div className="panel warm">
        <h2>
          <span className="badge">💌</span> 励ましの言葉
        </h2>
        <div className="words-grid">
          {ENCOURAGING_WORDS.map((w, i) => (
            <div key={w} className={`word-card c${i % 3}`}>
              {w}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ConsultPanel() {
  return (
    <section className="panel">
      <h2>
        <span className="badge">🧭</span> 相談の入口（家庭環境のこと）
      </h2>
      <p>
        家庭環境のことで悩んだとき、気持ちを聞いてくれる公的な窓口があります。ここでは一般的な案内だけを載せています。専門的な判断が必要なときは、下記の窓口に相談してください。
      </p>
      <div className="bubble green">
        <strong>市区町村の子育て支援センター・家庭児童相談室</strong>
        <br />
        お住まいの役所の「子育て支援」担当窓口です。家庭のこと、子育てのこと、幅広く相談できます。費用はかかりません。
      </div>
      <div className="bubble blue">
        <strong>児童相談所 相談専用ダイヤル「189（いちはやく）」</strong>
        <br />
        子どものことで心配なときの全国共通ダイヤルです。24時間受け付けています。
      </div>
      <div className="bubble">
        <strong>都道府県・市区町村の家庭相談窓口</strong>
        <br />
        家庭内の困りごと全般の相談先です。役所の代表電話から「家庭相談」と伝えればつないでもらえます。
      </div>
      <div className="bubble blue">
        <strong>地域包括支援センター（親の介護）</strong>
        <br />
        親の介護についての相談窓口です。お住まいの市区町村ごとに設置されていて、介護保険の使い方や介護の進め方を無料で相談できます。
      </div>
      <div className="bubble rose">
        <strong>緊急のとき</strong>
        <br />
        身の危険を感じたら、ためらわず <strong>110番</strong>（警察）に電話してください。
      </div>
      <p className="hint">
        ※ このアプリのAI返信は、気持ちに寄り添うためのもので、医療・法律などの専門的な助言ではありません。
      </p>
    </section>
  );
}
