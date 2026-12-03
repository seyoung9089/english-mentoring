import { useState } from 'react'
import { update, useData, getData, uid, api, load, type Passage, type Prompt, type Student, type WSet } from './store'
import { DAY, dayKey, fmt, parseWords } from './logic'
import { Back, Btn, Carousel, Empty } from './ui'

const nameOf = (d: ReturnType<typeof useData>, id?: string) => d.students.find((s) => s.id === id)?.name ?? '(삭제된 학생)'
const allActs = (d: ReturnType<typeof useData>, sid = '') => Object.entries(d.allProg).filter(([id]) => !sid || id === sid).flatMap(([id, p]) => (p.acts ?? []).map((x) => ({ ...x, sid: id }))).sort((x, y) => x.at - y.at)

export function Dashboard() {
  const d = useData(); const acts = allActs(d); const today = acts.filter((x) => dayKey(x.at) === dayKey(Date.now()))
  const week = acts.filter((x) => x.at >= Date.now() - 7 * DAY); const avg = (k: string) => { const s = week.filter((x) => x.kind === k && x.score != null); return s.length ? Math.round(s.reduce((t, x) => t + x.score!, 0) / s.length) : null }
  const idle = d.students.filter((st) => !acts.some((x) => x.sid === st.id && x.at >= Date.now() - 3 * DAY))
  const [msg, setMsg] = useState('')
  return <div className="view">
    <div className="grid2 stagger"><div className="stat"><b>{d.students.length}</b>학생</div><div className="stat"><b>{today.length}</b>오늘 활동</div><div className="stat"><b>{avg('test') ?? '-'}</b>주간 시험 평균</div><div className="stat"><b>{avg('write') != null ? (avg('write')! / 10).toFixed(1) : '-'}</b>주간 영작 평균</div></div>
    {idle.length > 0 && d.students.length > 0 && <div className="card">3일 이상 활동이 없는 학생: {idle.map((s) => s.name).join(', ')}</div>}
    <h3>영작 평가 제출</h3>{d.subs.slice(0, 20).map((sb) => <details key={sb.id} className="card" style={{ margin: '6px 0' }}><summary>{fmt(sb.at)} · <b>{nameOf(d, sb.studentId)}</b> · {sb.setTitle} · {sb.avg.toFixed(1)}/10</summary>
      {sb.items.map((it, i) => <div key={i} className="res"><div className="mute">[{it.prompt.dir === 'ko2en' ? '한→영' : '영→한'}] {it.prompt.text}</div><div>학생: {it.answer || '(무응답)'}</div><div>교정: {it.fb.corrected}</div><div className="mute">{it.fb.score}/10 {it.fb.comment}</div></div>)}
      <Btn sm style={{ marginTop: 8 }} onClick={async () => { if (confirm('이 제출을 지우고 학생이 다시 쓸 수 있게 할까요?')) { try { await api('resetSub', { id: sb.id }); await load() } catch (e) { setMsg((e as Error).message) } } }}>제출 초기화 (다시 쓰게 하기)</Btn></details>)}
    {!d.subs.length && <Empty>아직 제출된 영작이 없습니다.</Empty>}{msg && <p className="bad">{msg}</p>}
    <h3>학생 활동</h3>{acts.slice(-30).reverse().map((x, i) => <div key={i} style={{ padding: '6px 0', borderBottom: '1px solid var(--line)' }}><span className="mute">{fmt(x.at)}</span> · <b>{nameOf(d, x.sid)}</b> · {x.text}</div>)}
    {!acts.length && <Empty>아직 학생 활동이 없습니다.</Empty>}
    <Btn sm style={{ marginTop: 12 }} onClick={() => load()}>새로고침</Btn>
  </div>
}


export function StudentDetail({ id, back }: { id: string; back: () => void }) {
  const d = useData(); const st = d.students.find((s) => s.id === id); const pr = d.allProg[id]
  const tests = [...(pr?.tests ?? [])].reverse(); const reads = [...(pr?.reads ?? [])].reverse(); const cards = pr?.cards ?? []
  const subs = d.subs.filter((s) => s.studentId === id)
  const acts = allActs(d, id).slice(-20).reverse()
  const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0)
  return <div className="view"><Back onClick={back} title={st?.name ?? '학생'} />
    <div className="grid2"><div className="stat"><b>{tests.length}</b>단어 시험</div><div className="stat"><b>{subs.length}</b>영작 제출</div><div className="stat"><b>{reads.length}</b>리딩</div><div className="stat"><b>{cards.filter((c) => c.box <= 5).length}</b>복습 중 단어</div></div>
    <h3>단어</h3>
    {tests.map((r, i) => <div key={i} style={{ padding: '5px 0', borderBottom: '1px solid var(--line)' }}><span className="mute">{fmt(r.at)}</span> · {r.setTitle} · <b className={pct(r.correct, r.total) < 60 ? 'bad' : ''}>{r.correct}/{r.total}</b></div>)}
    {!tests.length && <div className="mute">아직 단어 시험 기록이 없습니다.</div>}
    {cards.filter((c) => c.box <= 5).length > 0 && <div className="card"><div className="mute">복습 상자에 담긴 단어 (상자 1~5)</div>{cards.filter((c) => c.box <= 5).map((c) => <span key={c.id} className="tag" style={{ margin: '3px 4px 0 0', background: 'var(--sf)', color: 'var(--ink)', border: '1px solid var(--line)' }}>{c.en} · {c.ko.split(',')[0]} · {c.box}</span>)}</div>}
    <h3>작문 (평가 제출)</h3>
    {subs.map((sb) => <details key={sb.id} className="card" style={{ margin: '6px 0' }}><summary>{fmt(sb.at)} · {sb.setTitle} · <b>{sb.avg.toFixed(1)}/10</b></summary>
      {sb.items.map((it, i) => <div key={i} className="res"><div className="mute">[{it.prompt.dir === 'ko2en' ? '한→영' : '영→한'}] {it.prompt.text}</div><div>학생: {it.answer || '(무응답)'}</div><div>교정: {it.fb.corrected}</div>{it.fb.usedGrammar && <div className="mute">사용한 문법: {it.fb.usedGrammar}</div>}{it.fb.better && <div className="mute">더 나은 표현: {it.fb.better}</div>}<div className="mute">{it.fb.score}/10 {it.fb.comment}</div></div>)}</details>)}
    {!subs.length && <div className="mute">아직 제출한 영작이 없습니다.</div>}
    <h3>리딩</h3>
    {reads.map((r, i) => <div key={i} style={{ padding: '5px 0', borderBottom: '1px solid var(--line)' }}><span className="mute">{fmt(r.at)}</span> · {r.title} · <b>{r.correct}/{r.total}</b></div>)}
    {!reads.length && <div className="mute">아직 리딩 기록이 없습니다.</div>}
    <h3>최근 활동</h3>{acts.map((x, i) => <div key={i} className="mute" style={{ padding: '3px 0' }}>{fmt(x.at)} · {x.text}</div>)}
    {!acts.length && <div className="mute">아직 활동이 없습니다.</div>}
  </div>
}

export function Reports() {
  const d = useData(); const [kind, setKind] = useState<7 | 1>(7); const [q, setQ] = useState(''); const [open, setOpen] = useState<string | null>(null)
  if (open) return <StudentDetail id={open} back={() => setOpen(null)} />
  const since = Date.now() - kind * DAY
  const list = d.students.filter((s) => s.name.toLowerCase().includes(q.trim().toLowerCase()))
  const avgOf = (a: { kind: string; score?: number }[], k: string) => { const s = a.filter((x) => x.kind === k && x.score != null); return s.length ? Math.round(s.reduce((t, x) => t + x.score!, 0) / s.length) : null }
  return <div className="view"><div className="grid2"><Btn pr={kind === 1} onClick={() => setKind(1)}>일간 (오늘)</Btn><Btn pr={kind === 7} onClick={() => setKind(7)}>주간 (7일)</Btn></div>
    <input id="rq" className="inp" style={{ margin: '10px 0' }} placeholder="학생 이름 검색" value={q} onChange={(e) => setQ(e.target.value)} />
    <div className="stagger">{list.map((st) => { const a = allActs(d, st.id).filter((x) => x.at >= since); const w = avgOf(a, 'write'); const sub = d.subs.filter((x) => x.studentId === st.id && x.at >= since)
      return <div key={st.id} className="card" style={{ margin: '8px 0', cursor: 'pointer' }} onClick={() => setOpen(st.id)}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><b>{st.name}</b><span className="mute">활동 {a.length}건</span></div>
        <div className="mute" style={{ marginTop: 4 }}>단어 시험 {avgOf(a, 'test') ?? '-'}점 · 영작 제출 {sub.length}건{w != null ? ` (평균 ${(w / 10).toFixed(1)}/10)` : ''} · 리딩 {avgOf(a, 'read') ?? '-'}%</div>
        <div className="mute" style={{ marginTop: 4 }}>눌러서 전체 기록 보기 →</div>
      </div> })}</div>
    {!d.students.length && <Empty>학생 탭에서 학생을 추가해 주세요.</Empty>}{d.students.length > 0 && !list.length && <Empty>검색 결과가 없습니다.</Empty>}</div>
}

const lines = (s: string) => s.split('\n').map((x) => x.trim()).filter(Boolean)
export function Content() {
  const d = useData(); const [tab, setTab] = useState<'w' | 'e' | 'r'>('w')
  return <div className="view"><div className="nav">{([['w', '단어장'], ['e', '영작 세트'], ['r', '리딩']] as const).map(([k, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}</div>
    {tab === 'w' && <WordEdit />}{tab === 'e' && <WriteEdit />}{tab === 'r' && <ReadEdit />}
    <span hidden>{d.role}</span></div>
}

function StudentPicker({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const d = useData(); const [q, setQ] = useState('')
  const list = d.students.filter((s) => s.name.toLowerCase().includes(q.trim().toLowerCase()))
  const toggle = (id: string) => onChange(value.includes(id) ? value.filter((x) => x !== id) : [...value, id])
  return <div style={{ marginTop: 10 }}>
    <b>배정할 학생 <span className="mute">({value.length}명 선택)</span></b>
    {d.students.length === 0 ? <div className="mute">학생 탭에서 학생을 먼저 추가해 주세요.</div> : <>
      <input className="inp" style={{ margin: '6px 0' }} placeholder="학생 이름 검색" value={q} onChange={(e) => setQ(e.target.value)} />
      <div style={{ display: 'flex', gap: 6, marginBottom: 6 }}><Btn sm onClick={() => onChange([...new Set([...value, ...list.map((s) => s.id)])])}>검색된 학생 모두 선택</Btn><Btn sm onClick={() => onChange([])}>선택 해제</Btn></div>
      <div style={{ maxHeight: 180, overflowY: 'auto', border: '1px solid var(--line)', borderRadius: 10, padding: '4px 10px' }}>
        {list.map((s) => <label key={s.id} style={{ display: 'block', padding: '3px 0' }}><input type="checkbox" checked={value.includes(s.id)} onChange={() => toggle(s.id)} /> {s.name}</label>)}
        {!list.length && <span className="mute">검색 결과가 없습니다.</span>}</div></>}
  </div>
}
const assign = (ids: string[], f: 'wordSetIds' | 'wsetIds', setId: string) => {
  const d = getData()
  ids.forEach((sid) => { const st = d.students.find((s) => s.id === sid); if (!st) return
    const nv = [...st[f], setId]; update((x) => { x.students.find((z) => z.id === sid)![f] = nv }); api('saveStudent', { student: { ...st, [f]: nv } }).catch(() => {}) })
}
const shrink = (f: File) => new Promise<string>((res) => {
  const im = new Image(); const u = URL.createObjectURL(f)
  im.onload = () => { const k = Math.min(1, 240 / Math.max(im.width, im.height)); const c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k)
    c.getContext('2d')!.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); res(c.toDataURL('image/jpeg', 0.6)) }
  im.src = u
})
function WordEdit() {
  const d = useData(); const [t, setT] = useState(''); const [x, setX] = useState(''); const [imgs, setImgs] = useState<Record<string, string>>({}); const [pick, setPick] = useState<string[]>([])
  const ws = parseWords(x)
  return <div>{d.wordSets.map((s) => <div key={s.id} className="row" style={{ cursor: 'default' }}><span>{s.title} <span className="mute">{s.words.length}단어{s.words.some((w) => w.img) ? ' · 이미지' : ''}</span></span><Btn sm onClick={() => confirm('삭제할까요?') && update((y) => { y.wordSets = y.wordSets.filter((z) => z.id !== s.id) })}>삭제</Btn></div>)}
    <div className="card"><b>새 단어장</b><input className="inp" style={{ margin: '8px 0' }} placeholder="제목 (예: 민지 3주차)" value={t} onChange={(e) => setT(e.target.value)} />
      <textarea className="inp" rows={6} placeholder={'한 줄에 하나씩: 영어 = 뜻\nabandon = 버리다, 포기하다'} value={x} onChange={(e) => setX(e.target.value)} />
      {ws.length > 0 && <div style={{ marginTop: 8 }}>{ws.map((w) => <div key={w.en} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 0' }}>
        <b style={{ flex: 1 }}>{w.en} <span className="mute">{w.ko}</span></b>
        {imgs[w.en] && <img src={imgs[w.en]} alt="" style={{ height: 36, borderRadius: 6 }} />}
        <label className="btn sm" style={{ cursor: 'pointer' }}>{imgs[w.en] ? '변경' : '이미지'}<input type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) { const u = await shrink(f); setImgs((m) => ({ ...m, [w.en]: u })) } }} /></label></div>)}</div>}
      <StudentPicker value={pick} onChange={setPick} />
      <Btn pr style={{ marginTop: 8 }} disabled={!t.trim() || !ws.length} onClick={() => { const id = uid(); update((y) => { y.wordSets.push({ id, title: t.trim(), words: ws.map((w) => ({ ...w, img: imgs[w.en] })) }) }); assign(pick, 'wordSetIds', id); setT(''); setX(''); setImgs({}); setPick([]) }}>추가 ({ws.length}단어{pick.length ? ` · ${pick.length}명 배정` : ''})</Btn></div></div>
}
function WriteEdit() {
  const d = useData(); const [t, setT] = useState(''); const [g, setG] = useState(''); const [ko, setKo] = useState(''); const [en, setEn] = useState(''); const [pick, setPick] = useState<string[]>([])
  const mk = (txt: string, dir: 'ko2en' | 'en2ko'): Prompt[] => lines(txt).map((l) => { const i = l.search(/[=|]/); const a = (i < 0 ? l : l.slice(0, i)).trim(); const b = i < 0 ? '' : l.slice(i + 1).trim(); return { id: uid(), dir, text: a, models: b.split(';').map((z) => z.trim()).filter(Boolean) } })
  const all = () => [...mk(ko, 'ko2en'), ...mk(en, 'en2ko')]
  return <div>{d.wsets.map((s: WSet) => <div key={s.id} className="row" style={{ cursor: 'default' }}><span>{s.title} <span className="mute">한→영 {s.prompts.filter((p) => p.dir === 'ko2en').length} · 영→한 {s.prompts.filter((p) => p.dir === 'en2ko').length}</span></span><Btn sm onClick={() => confirm('삭제할까요?') && update((y) => { y.wsets = y.wsets.filter((z) => z.id !== s.id) })}>삭제</Btn></div>)}
    <div className="card"><b>새 영작 세트 (평가용)</b><input className="inp" style={{ margin: '8px 0' }} placeholder="제목" value={t} onChange={(e) => setT(e.target.value)} /><input className="inp" placeholder="연습 문법 (예: 현재완료)" value={g} onChange={(e) => setG(e.target.value)} />
      <div style={{ marginTop: 10 }}><b>한국어 → 영어 (학생이 영어로 씁니다)</b></div>
      <textarea className="inp" rows={4} placeholder={'한 줄에 한 문장: 한국어 문장 = 모범 답안 (여러 개는 ; 로 구분)\n나는 책을 읽는다. = I read a book.'} value={ko} onChange={(e) => setKo(e.target.value)} />
      <div style={{ marginTop: 10 }}><b>영어 → 한국어 (학생이 한국어로 씁니다)</b></div>
      <textarea className="inp" rows={4} placeholder={'한 줄에 한 문장: 영어 문장 = 모범 답안\nShe reads a book. = 그녀는 책을 읽는다.'} value={en} onChange={(e) => setEn(e.target.value)} />
      <StudentPicker value={pick} onChange={setPick} />
      <Btn pr style={{ marginTop: 8 }} disabled={!t.trim() || !all().length} onClick={() => { const id = uid(); update((y) => { y.wsets.push({ id, title: t.trim(), grammar: g.trim(), prompts: all() }) }); assign(pick, 'wsetIds', id); setT(''); setG(''); setKo(''); setEn(''); setPick([]) }}>추가 (한→영 {mk(ko, 'ko2en').length} · 영→한 {mk(en, 'en2ko').length}{pick.length ? ` · ${pick.length}명 배정` : ''})</Btn></div></div>
}
function ReadEdit() {
  const d = useData(); const [t, setT] = useState(''); const [tx, setTx] = useState(''); const [q, setQ] = useState('')
  const parse = () => lines(q).map((l) => { const [a, b, c] = l.split(/[=|]/).map((z) => z.trim()); const ch = (b ?? '').split(';').map((z) => z.trim()).filter(Boolean); return { q: a, choices: ch, answer: Math.max(0, (parseInt(c) || 1) - 1) } }).filter((z) => z.q && z.choices.length > 1)
  return <div>{d.passages.map((p: Passage) => <div key={p.id} className="row" style={{ cursor: 'default' }}><span>{p.title} <span className="mute">{p.questions.length}문제</span></span><Btn sm onClick={() => confirm('삭제할까요?') && update((y) => { y.passages = y.passages.filter((z) => z.id !== p.id) })}>삭제</Btn></div>)}
    <div className="card"><b>새 지문</b><input className="inp" style={{ margin: '8px 0' }} placeholder="제목" value={t} onChange={(e) => setT(e.target.value)} /><textarea className="inp" rows={5} placeholder="지문" value={tx} onChange={(e) => setTx(e.target.value)} />
      <textarea className="inp" style={{ marginTop: 8 }} rows={4} placeholder={'한 줄에 한 문제: 질문 = 보기1;보기2;보기3;보기4 = 정답번호\nWhat is the topic? = Sleep;Sports;Food;Music = 1'} value={q} onChange={(e) => setQ(e.target.value)} />
      <Btn pr style={{ marginTop: 8 }} disabled={!t.trim() || !tx.trim()} onClick={() => { update((y) => { y.passages.push({ id: uid(), title: t.trim(), text: tx.trim(), questions: parse() }) }); setT(''); setTx(''); setQ('') }}>추가 ({parse().length}문제)</Btn></div></div>
}

export function Students() {
  const d = useData(); const [n, setN] = useState(''); const [msg, setMsg] = useState(''); const [open, setOpen] = useState<string | null>(null)
  if (open) return <StudentDetail id={open} back={() => setOpen(null)} />
  const run = async (fn: () => Promise<unknown>) => { try { await fn(); await load(); setMsg('') } catch (e) { setMsg((e as Error).message) } }
  const toggle = (st: Student, f: 'wordSetIds' | 'wsetIds', id: string) => { const nv = st[f].includes(id) ? st[f].filter((z) => z !== id) : [...st[f], id]; update((x) => { x.students.find((z) => z.id === st.id)![f] = nv }); api('saveStudent', { student: { ...st, [f]: nv } }).catch((e) => setMsg(e.message)) }
  return <div className="view">
    <p className="mute">학생마다 단어장과 영작 세트를 따로 배정합니다. 학생은 아래 코드로 로그인하며, 배정된 내용만 볼 수 있습니다.</p>
    {d.students.map((st) => <div key={st.id} className="card rise"><div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}><b>{st.name}</b><span><span className="tag" style={{ letterSpacing: 2, fontSize: 14 }}>{st.code}</span> <Btn sm onClick={() => setOpen(st.id)}>기록 보기</Btn> <Btn sm onClick={() => confirm(`${st.name} 학생과 기록을 모두 삭제할까요?`) && run(() => api('deleteStudent', { id: st.id }))}>삭제</Btn></span></div>
      <div className="mute" style={{ marginTop: 8 }}>단어장</div>{d.wordSets.map((w) => <label key={w.id} style={{ display: 'block' }}><input type="checkbox" checked={st.wordSetIds.includes(w.id)} onChange={() => toggle(st, 'wordSetIds', w.id)} /> {w.title}</label>)}
      {!d.wordSets.length && <span className="mute">콘텐츠 탭에서 단어장을 먼저 만들어 주세요.</span>}
      <div className="mute" style={{ marginTop: 8 }}>영작 세트</div>{d.wsets.map((w) => <label key={w.id} style={{ display: 'block' }}><input type="checkbox" checked={st.wsetIds.includes(w.id)} onChange={() => toggle(st, 'wsetIds', w.id)} /> {w.title}</label>)}</div>)}
    <div className="card"><input id="sname" className="inp" placeholder="학생 이름" value={n} onChange={(e) => setN(e.target.value)} /><Btn pr style={{ marginTop: 8 }} disabled={!n.trim()} onClick={() => run(async () => { await api('saveStudent', { student: { name: n.trim(), wordSetIds: [], wsetIds: [] } }); setN('') })}>학생 추가</Btn></div>
    {!d.hasHook && <p className="bad">설정에서 Google Chat 웹훅 주소를 등록하면 학생 제출이 알림으로 옵니다.</p>}
    {msg && <p className="bad">{msg}</p>}</div>
}

export function TeacherHome() {
  const d = useData(); const [open, setOpen] = useState<string | null>(null)
  if (open) return <StudentDetail id={open} back={() => setOpen(null)} />
  if (!d.students.length) return <Empty>학생 탭에서 학생을 추가하면 수업 카드가 여기에 나타납니다.</Empty>
  return <Carousel items={d.students.map((s) => ({ key: s.id, title: '영어 멘토링', sub: s.name, onEnter: () => setOpen(s.id) }))} />
}
