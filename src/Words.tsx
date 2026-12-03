import { useMemo, useRef, useState } from 'react'
import { logAct, update, useData, type Card, type Word, type WordSet, uid } from './store'
import { BOX_DAYS, DAY, checkEn, checkKo, shuffle } from './logic'
import { Back, Bar, Btn, Empty } from './ui'

const addCard = (cards: Card[], w: Word) => {
  const c = cards.find((x) => x.en === w.en)
  if (c) { c.box = 1; c.due = Date.now() } else cards.push({ id: uid(), en: w.en, ko: w.ko, img: w.img, box: 1, due: Date.now() })
}

export function Words({ go }: { go: (v: string) => void }) {
  const d = useData(); const [sel, setSel] = useState<WordSet | null>(null)
  const due = d.cards.filter((c) => c.box <= 5 && c.due <= Date.now()).length
  if (sel) return <SetHome s={sel} back={() => setSel(null)} />
  return <div className="view">
    {due > 0 && <div className="row" onClick={() => go('review')}><span>오늘 복습할 단어 <b>{due}</b>개</span><span className="tag">복습하기</span></div>}
    <div className="stagger">{d.wordSets.map((s) => <div key={s.id} className="row" onClick={() => setSel(s)}><span>{s.title}</span><span className="mute">{s.words.length}단어</span></div>)}</div>
    {!d.wordSets.length && <Empty>선생님 화면에서 단어장을 추가해 주세요.</Empty>}
  </div>
}

function SetHome({ s, back }: { s: WordSet; back: () => void }) {
  const [mode, setMode] = useState<'home' | 'flash' | 'test'>('home')
  if (mode === 'flash') return <Flash s={s} done={() => setMode('home')} />
  if (mode === 'test') return <Test s={s} done={() => setMode('home')} />
  return <div className="view"><Back onClick={back} title={s.title} />
    <div className="row" onClick={() => setMode('flash')}><span>외우기 (뜻을 써 보기)</span><span>→</span></div>
    <div className="row" onClick={() => setMode('test')}><span>단어 시험 (한 페이지)</span><span>→</span></div>
    <div className="card">{s.words.map((w) => <div key={w.id} style={{ display: 'flex', justifyContent: 'space-between' }}><b>{w.en}</b><span className="mute">{w.ko}</span></div>)}</div></div>
}

export function Flash({ s, done }: { s: WordSet; done: () => void }) {
  const [deck, setDeck] = useState(() => shuffle(s.words)); const [i, setI] = useState(0)
  const [v, setV] = useState(''); const [shown, setShown] = useState(false)
  const [total] = useState(s.words.length); const rated = useRef(new Set<string>())
  const ref = useRef<HTMLInputElement>(null); const [list, setList] = useState(false)
  if (list) return <div className="view"><div className="mute center" style={{ marginBottom: 8 }}>{s.title} · 전체 {s.words.length}단어</div>
    <div className="card" style={{ padding: '6px 18px' }}>{s.words.map((w) => <div key={w.id} style={{ display: 'flex', gap: 12, alignItems: 'baseline', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--line)' }}><b style={{ flex: '0 0 40%', wordBreak: 'break-word' }}>{w.en}</b><span style={{ flex: 1, textAlign: 'right' }}>{w.ko}</span></div>)}</div>
    <Btn pr style={{ width: '100%' }} onClick={() => setList(false)}>외우던 화면으로 돌아가기</Btn></div>
  if (i >= deck.length) return <div className="view center"><div className="big">완료</div><p className="mute">{s.words.length}단어를 모두 확인했습니다.</p><Btn pr onClick={() => { update((x) => logAct(x, { kind: 'flash', text: `${s.title} 암기 완료` })); done() }}>단어 시험 보러 가기</Btn></div>
  const w = deck[i]; const ok = checkKo(v, w.ko)
  const next = (know: boolean) => {
    if (!know) { update((x) => addCard(x.cards, w)); setDeck([...deck, w]) }
    else rated.current.add(w.id)
    setI(i + 1); setV(''); setShown(false); setTimeout(() => ref.current?.focus(), 50)
  }
  return <div className="view"><div className="mute center">{Math.min(i + 1, deck.length)} / {deck.length}</div><Bar v={rated.current.size / total} />
    <div key={i} className="card center pop" style={{ padding: 28 }}>
      {w.img && <img src={w.img} alt="" style={{ maxWidth: '100%', maxHeight: 180, borderRadius: 10 }} />}<div className="big">{w.en}</div>
      <input ref={ref} autoFocus className="inp" style={{ textAlign: 'center' }} placeholder="뜻을 써 보세요" value={v} disabled={shown}
        onChange={(e) => setV(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && v.trim() && setShown(true)} />
      {shown && <div className="rise" style={{ marginTop: 12 }}><div className={v && !ok ? 'bad' : 'ok'}>{v ? (ok ? '정답입니다' : '다시 확인해 보세요') : ''}</div><b>{w.ko}</b></div>}
    </div>
    {!shown ? <div className="grid2"><Btn onClick={() => setShown(true)}>뜻 보기</Btn><Btn pr disabled={!v.trim()} onClick={() => setShown(true)}>확인</Btn></div>
      : <div className="grid2"><Btn onClick={() => next(false)}>몰라요</Btn><Btn pr onClick={() => next(true)}>알아요</Btn></div>}
    <div className="center" style={{ marginTop: 14 }}><button className="mute" style={{ background: 'none', border: 0, textDecoration: 'underline', cursor: 'pointer', fontSize: 13 }} onClick={() => setList(true)}>전체 단어 리스트</button></div>
  </div>
}

export function Test({ s, done }: { s: WordSet; done: () => void }) {
  const words = useMemo(() => shuffle(s.words).slice(0, 30), [s])
  const [a, setA] = useState<Record<string, string>>({}); const [res, setRes] = useState<boolean | null>(null)
  const [r, setR] = useState<Record<string, boolean>>({})
  const submit = () => {
    const rr: Record<string, boolean> = {}; words.forEach((w) => { rr[w.id] = checkKo(a[w.id] ?? '', w.ko) })
    const n = Object.values(rr).filter(Boolean).length
    update((x) => { words.filter((w) => !rr[w.id]).forEach((w) => addCard(x.cards, w)); x.tests.push({ at: Date.now(), setTitle: s.title, total: words.length, correct: n }); logAct(x, { kind: 'test', text: `${s.title} 단어 시험 ${n}/${words.length}`, score: Math.round((n / words.length) * 100), detail: `틀린 단어: ${words.filter((w) => !rr[w.id]).map((w) => `${w.en}(${(a[w.id] ?? '').trim() || '무응답'})`).join(', ') || '없음'}` }) })
    setR(rr); setRes(true); window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const n = Object.values(r).filter(Boolean).length
  return <div className="view"><Back onClick={done} title={`${s.title} 시험`} />
    {res && <div className="card center pop"><div className="big">{n} / {words.length}</div><span className="mute">틀린 단어는 복습에 자동으로 담겼습니다.</span></div>}
    {words.map((w, i) => <div key={w.id} className="card stagger" style={{ margin: '8px 0', padding: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}><b>{i + 1}. {w.en}</b>{res && <span className={r[w.id] ? 'ok' : 'bad'}>{r[w.id] ? '✓' : '✗'}</span>}</div>
      {w.img && <img src={w.img} alt="" style={{ maxWidth: '100%', maxHeight: 140, borderRadius: 8, marginTop: 6 }} />}<input className="inp" style={{ marginTop: 6 }} disabled={res !== null} value={a[w.id] ?? ''} placeholder="뜻"
        onChange={(e) => setA({ ...a, [w.id]: e.target.value })}
        onKeyDown={(e) => { if (e.key === 'Enter') { const el = (e.currentTarget.closest('.card')?.nextElementSibling?.querySelector('input')) as HTMLInputElement | null; el?.focus() } }} />
      {res && !r[w.id] && <div className="mute" style={{ marginTop: 4 }}>정답: {w.ko}</div>}
    </div>)}
    {res === null ? <Btn pr style={{ width: '100%' }} onClick={submit}>제출하고 채점</Btn> : <Btn pr style={{ width: '100%' }} onClick={() => { setA({}); setR({}); setRes(null) }}>다시 시험</Btn>}
  </div>
}

export function Review({ back }: { back: () => void }) {
  const d = useData()
  const [deck] = useState(() => d.cards.filter((c) => c.box <= 5 && c.due <= Date.now()).map((c) => c.id))
  const [i, setI] = useState(0); const [v, setV] = useState(''); const [fb, setFb] = useState<boolean | null>(null); const [right, setRight] = useState(0)
  if (!deck.length) return <div className="view"><Back onClick={back} title="오답 복습" /><Empty>지금 복습할 단어가 없습니다.</Empty></div>
  if (i >= deck.length) return <div className="view center"><div className="big">{right} / {deck.length}</div><p className="mute">복습을 마쳤습니다.</p><Btn pr onClick={() => { update((x) => logAct(x, { kind: 'review', text: `복습 ${right}/${deck.length}`, score: Math.round((right / deck.length) * 100) })); back() }}>마치기</Btn></div>
  const c = d.cards.find((x) => x.id === deck[i])
  if (!c) { setI(i + 1); return null }
  const check = () => {
    const ok = checkEn(v, c.en); setFb(ok); if (ok) setRight(right + 1)
    update((x) => { const k = x.cards.find((y) => y.id === c.id)!; if (ok) { k.box += 1; k.due = Date.now() + (BOX_DAYS[k.box - 1] ?? 30) * DAY } else { k.box = 1; k.due = Date.now() + DAY } })
  }
  return <div className="view"><Back onClick={back} title="오답 복습" /><Bar v={i / deck.length} />
    <div key={i} className="card center pop" style={{ padding: 28 }}>
      {c.img && <img src={c.img} alt="" style={{ maxWidth: '100%', maxHeight: 160, borderRadius: 10 }} />}<div className="big">{c.ko}</div>
      <input autoFocus className="inp" style={{ textAlign: 'center' }} placeholder="영어 단어" value={v} disabled={fb !== null} onChange={(e) => setV(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (fb === null ? v.trim() && check() : (setI(i + 1), setV(''), setFb(null)))} />
      {fb !== null && <div className={`rise ${fb ? 'ok' : 'bad shake'}`} style={{ marginTop: 10 }}>{fb ? '정답입니다' : <>정답: <b>{c.en}</b></>}</div>}
    </div>
    {fb === null ? <Btn pr style={{ width: '100%' }} disabled={!v.trim()} onClick={check}>확인</Btn> : <Btn pr style={{ width: '100%' }} onClick={() => { setI(i + 1); setV(''); setFb(null) }}>다음</Btn>}
  </div>
}
