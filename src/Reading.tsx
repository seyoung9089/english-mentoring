import { useState } from 'react'
import { logAct, update, useData, type Passage } from './store'
import { Back, Btn, Empty } from './ui'

export function Readings() {
  const d = useData(); const [sel, setSel] = useState<Passage | null>(null)
  if (sel) return <Read p={sel} back={() => setSel(null)} />
  return <div className="view stagger">{d.passages.map((p) => <div key={p.id} className="row" onClick={() => setSel(p)}><span>{p.title}</span><span className="mute">{p.questions.length}문제</span></div>)}
    {!d.passages.length && <Empty>리딩 지문이 아직 없습니다.</Empty>}</div>
}
export function Read({ p, back }: { p: Passage; back: () => void }) {
  const [a, setA] = useState<Record<number, number>>({}); const [done, setDone] = useState(false)
  const n = p.questions.filter((q, i) => a[i] === q.answer).length
  const submit = () => { setDone(true); update((x) => { x.reads.push({ at: Date.now(), title: p.title, total: p.questions.length, correct: n }); logAct(x, { kind: 'read', text: `${p.title} 리딩 ${n}/${p.questions.length}`, score: Math.round((n / Math.max(1, p.questions.length)) * 100) }) }) }
  return <div className="view"><Back onClick={back} title={p.title} />
    <div className="card" style={{ lineHeight: 1.9 }}>{p.text}</div>
    {done && <div className="card center pop"><div className="big">{n} / {p.questions.length}</div></div>}
    {p.questions.map((q, i) => <div key={i} className="card" style={{ margin: '10px 0' }}><b>{i + 1}. {q.q}</b>
      {q.choices.map((c, j) => <label key={j} style={{ display: 'block', padding: '6px 0', cursor: 'pointer' }} className={done ? (j === q.answer ? 'ok' : a[i] === j ? 'bad' : '') : ''}>
        <input type="radio" disabled={done} checked={a[i] === j} onChange={() => setA({ ...a, [i]: j })} /> {c}</label>)}</div>)}
    {!done ? <Btn pr style={{ width: '100%' }} onClick={submit}>제출</Btn> : <Btn pr style={{ width: '100%' }} onClick={back}>목록으로</Btn>}
  </div>
}
