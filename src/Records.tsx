import { useData } from './store'
import { dayKey, fmt, DAY } from './logic'

export function stats(d: ReturnType<typeof useData>, since = 0) {
  const a = d.acts.filter((x) => x.at >= since); const avg = (k: string) => { const s = a.filter((x) => x.kind === k && x.score != null); return s.length ? Math.round(s.reduce((t, x) => t + x.score!, 0) / s.length) : null }
  return { n: a.length, test: avg('test'), write: avg('write'), read: avg('read'), review: avg('review'), days: new Set(a.map((x) => dayKey(x.at))).size }
}
export const streak = (d: ReturnType<typeof useData>) => { const ds = new Set(d.acts.map((x) => dayKey(x.at))); let n = 0; let t = Date.now(); if (!ds.has(dayKey(t))) t -= DAY; while (ds.has(dayKey(t))) { n++; t -= DAY } return n }

export function Records() {
  const d = useData(); const s = stats(d); const week = [...Array(7)].map((_, i) => { const t = Date.now() - (6 - i) * DAY; return { l: `${new Date(t).getMonth() + 1}/${new Date(t).getDate()}`, n: d.acts.filter((x) => dayKey(x.at) === dayKey(t)).length } })
  const max = Math.max(1, ...week.map((w) => w.n)); const learned = d.wordSets.reduce((t, x) => t + x.words.length, 0)
  return <div className="view">
    <div className="grid2 stagger"><div className="stat"><b>{streak(d)}일</b>연속 학습</div><div className="stat"><b>{s.test ?? '-'}</b>단어 시험 평균</div><div className="stat"><b>{s.write != null ? (s.write / 10).toFixed(1) : '-'}</b>영작 평균(10점)</div><div className="stat"><b>{s.read ?? '-'}</b>리딩 평균</div></div>
    <h3>최근 7일 활동</h3>
    <div className="card" style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 120 }}>{week.map((w) => <div key={w.l} style={{ flex: 1, textAlign: 'center' }}><div style={{ height: Math.max(4, (w.n / max) * 70), background: 'var(--pr)', borderRadius: 4, transition: 'height .5s' }} /><div className="mute" style={{ fontSize: 11 }}>{w.l}</div></div>)}</div>
    <h3>복습 상자</h3><div className="mute">담긴 단어 {d.cards.length}개 · 졸업 {d.cards.filter((c) => c.box > 5).length}개 · 전체 단어 {learned}개</div>
    <h3>최근 기록</h3>{d.acts.slice(-10).reverse().map((x, i) => <div key={i} className="mute" style={{ padding: '4px 0' }}>{fmt(x.at)} · {x.text}</div>)}
    {!d.acts.length && <div className="mute">아직 기록이 없습니다.</div>}
  </div>
}
