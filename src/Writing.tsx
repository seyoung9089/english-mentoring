import { useState } from 'react'
import { update, useData, api, type Fb, type WSet } from './store'
import { Back, Btn, Empty } from './ui'

export function Writings() {
  const d = useData(); const [sel, setSel] = useState<WSet | null>(null)
  if (sel) return <WritePage s={sel} back={() => setSel(null)} />
  return <div className="view">
    <div className="stagger">{d.wsets.map((s) => { const last = d.subs.filter((x) => x.setId === s.id).at(-1)
      return <div key={s.id} className="row" onClick={() => setSel(s)}><span>{s.title}<br /><span className="mute">{s.prompts.length}문장{s.grammar ? ` · ${s.grammar}` : ''}</span></span>{last ? <span className="tag">{last.avg.toFixed(1)}/10</span> : <span className="mute">→</span>}</div> })}</div>
    {!d.wsets.length && <Empty>선생님이 영작 세트를 추가하면 여기에 보입니다.</Empty>}
  </div>
}

export function WritePage({ s, back }: { s: WSet; back: () => void }) {
  const d = useData(); const prev = d.subs.filter((x) => x.setId === s.id).at(-1)
  const [a, setA] = useState<Record<string, string>>(() => (prev ? Object.fromEntries(prev.items.map((it) => [it.prompt.id, it.answer])) : {}))
  const [fb, setFb] = useState<Record<string, Fb> | null>(() => (prev ? Object.fromEntries(prev.items.map((it) => [it.prompt.id, it.fb])) : null))
  const [busy, setBusy] = useState(false); const [err, setErr] = useState('')
  const submit = async () => {
    if (!confirm('평가용이라 제출하면 수정할 수 없습니다. 제출할까요?')) return
    setBusy(true); setErr('')
    try {
      const r = await api('submitWriting', { setId: s.id, answers: a })
      const sub = r.sub
      update((x) => { x.subs.push(sub) })
      setFb(Object.fromEntries(sub.items.map((it: { prompt: { id: string }; fb: Fb }) => [it.prompt.id, it.fb]))); window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (e) { setErr((e as Error).message) }
    setBusy(false)
  }
  const avg = fb ? Object.values(fb).reduce((t, f) => t + f.score, 0) / Object.values(fb).length : 0
  return <div className="view"><Back onClick={back} title={s.title} />
    {s.grammar && <p className="mute">연습 문법: {s.grammar}</p>}
    {fb && <div className="card center pop"><div className="big">{avg.toFixed(1)} / 10</div><span className="mute">{Object.values(fb)[0]?.ai ? 'AI 채점 결과' : '임시 채점 결과'} · 제출 완료</span></div>}
    {s.prompts.map((p, i) => <div key={p.id} className="card" style={{ margin: '10px 0' }}>
      <div className="mute">{i + 1}. {p.dir === 'ko2en' ? '한국어 → 영어' : '영어 → 한국어'}</div>
      <div style={{ fontWeight: 600, margin: '4px 0 8px' }}>{p.text}</div>
      <textarea className="inp" rows={2} disabled={!!fb} value={a[p.id] ?? ''} onChange={(e) => setA({ ...a, [p.id]: e.target.value })} placeholder="여기에 쓰세요" />
      {fb && <div className="res rise" style={{ marginTop: 10 }}>
        <div><b className={fb[p.id].score >= 7 ? 'ok' : 'bad'}>{fb[p.id].score}/10</b></div>
        {fb[p.id].corrected && <div>교정: <span className="hl">{fb[p.id].corrected}</span></div>}
        {fb[p.id].usedGrammar && <div className="mute">사용한 문법: {fb[p.id].usedGrammar}</div>}
        {fb[p.id].better && <div className="mute">더 나은 표현: {fb[p.id].better}</div>}
        {fb[p.id].comment && <div>{fb[p.id].comment}</div>}
      </div>}
    </div>)}
    {err && <p className="bad">{err}</p>}
    {!fb ? <Btn pr style={{ width: '100%' }} disabled={busy} onClick={submit}>{busy ? '채점 중…' : '한 번에 제출하고 채점'}</Btn> : <p className="mute center">평가용 영작이라 다시 쓸 수 없습니다. 결과가 선생님께 전달되었습니다.</p>}
  </div>
}
