import { useMemo, useState } from 'react';
import PotKun from './PotKun';
import DadIcon from './DadIcon';
import { CONDITION_BANDS, bandOf } from '../data';
import { setState, todayKey, useAppState } from '../store';

function Gauge({ value }: { value: number }) {
  const band = bandOf(value);
  const r = 92;
  const c = 2 * Math.PI * r;
  const filled = (value / 100) * c;
  const tired = value <= 20;
  // walk cycle: fast and lively when high, slow when low
  const cycle = tired ? 1.75 : 1.75 - (value / 100) * 1.2; // 1.75s → 0.55s
  return (
    <div className="gauge">
      <svg className="ring" width="220" height="220" viewBox="0 0 220 220">
        <circle cx="110" cy="110" r={r} fill="none" stroke="#d7e6e1" strokeWidth="16" />
        <circle
          cx="110"
          cy="110"
          r={r}
          fill="none"
          stroke={band.color}
          strokeWidth="16"
          strokeLinecap="round"
          strokeDasharray={`${filled} ${c}`}
        />
      </svg>
      <div className="gauge-center">
        <PotKun size={86} variant="full" walking tired={tired} cycleSec={cycle} />
        <div className="gauge-value">{value}</div>
        <div className="gauge-band" style={{ color: band.color }}>
          {band.label}
        </div>
      </div>
    </div>
  );
}

function SupportScene() {
  return (
    <div className="support-scene" role="img" aria-label="仲間のお父さんとポットくんが支えています">
      <div className="msg">大丈夫。みんなで支えています。</div>
      <DadIcon type="suit" size={44} pose="support" face="happy" />
      <DadIcon type="apron" size={46} face="tired" />
      <PotKun size={44} sweat />
      <DadIcon type="work" size={44} pose="support" flip face="happy" />
    </div>
  );
}

function History() {
  const { conditions } = useAppState();
  const { days, average, latest } = useMemo(() => {
    const byDate = new Map(conditions.map((c) => [c.date, c.value]));
    const days: { date: string; label: string; value: number | null }[] = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = todayKey(d);
      days.push({ date: key, label: String(d.getDate()), value: byDate.get(key) ?? null });
    }
    const last7 = days.slice(-7).filter((d) => d.value !== null) as { value: number }[];
    const average =
      last7.length > 0 ? Math.round(last7.reduce((a, d) => a + d.value, 0) / last7.length) : null;
    const latest = [...conditions].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 7);
    return { days, average, latest };
  }, [conditions]);

  return (
    <div style={{ marginTop: 18 }}>
      <h3 style={{ margin: '0 0 8px' }}>調子の履歴（直近14日）</h3>
      <div className="history-bars">
        {days.map((d) => (
          <div
            key={d.date}
            className={`history-bar ${d.value === null ? 'empty' : ''}`}
            style={
              d.value === null
                ? { height: '10%' }
                : { height: `${Math.max(6, d.value)}%`, background: bandOf(d.value).color }
            }
            title={d.value === null ? `${d.date}：記録なし` : `${d.date}：${d.value}`}
          />
        ))}
      </div>
      <div className="history-labels">
        {days.map((d) => (
          <span key={d.date}>{d.label}</span>
        ))}
      </div>
      <p className="hint">
        {average !== null
          ? `直近7日で記録のある日の平均は ${average} です。`
          : 'まだ記録がありません。今日の調子を入れると、ここに貯まっていきます。'}
      </p>
      {latest.length > 0 && (
        <ul className="history-list">
          {latest.map((c) => (
            <li key={c.date}>
              <span>{c.date}</span>
              <span>
                <strong>{c.value}</strong>（{bandOf(c.value).label}）
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function ConditionPanel() {
  const { conditions } = useAppState();
  const today = todayKey();
  const saved = conditions.find((c) => c.date === today);
  const [value, setValue] = useState<number>(saved?.value ?? 50);
  const [savedNow, setSavedNow] = useState(false);
  const band = bandOf(value);

  const save = () => {
    setState((s) => ({
      ...s,
      conditions: [...s.conditions.filter((c) => c.date !== today), { date: today, value }],
    }));
    setSavedNow(true);
  };

  return (
    <section className="panel">
      <h2>
        <span className="badge">🌡</span> 今日の調子
      </h2>
      <div className="gauge-wrap">
        <Gauge value={value} />
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={value}
        aria-label="今日の調子（0から100）"
        onChange={(e) => {
          setValue(Number(e.target.value));
          setSavedNow(false);
        }}
      />
      <div className="chip-row" style={{ justifyContent: 'center', margin: '4px 0 12px' }}>
        {CONDITION_BANDS.map((b, i) => (
          <button
            key={b.label}
            className={`chip cat-${i} ${band.label === b.label ? 'active' : ''}`}
            onClick={() => {
              setValue(b.chipValue);
              setSavedNow(false);
            }}
          >
            {b.label}
          </button>
        ))}
      </div>
      <div style={{ textAlign: 'center' }}>
        <button className="btn green" onClick={save}>
          今日の調子を記録する
        </button>
        {savedNow && <p className="hint">記録しました。</p>}
        {saved && !savedNow && <p className="hint">今日は {saved.value} で記録済みです（上書きできます）。</p>}
      </div>
      {value <= 20 && <SupportScene />}
      <History />
    </section>
  );
}
