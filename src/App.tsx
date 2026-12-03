import { useEffect, useState } from 'react'
import { useData, load, logout } from './store'
import { Login } from './Login'
import { applyTheme } from './themes'
import { Settings } from './Settings'
import { Flash, Test, Review } from './Words'
import { WritePage } from './Writing'
import { Read } from './Reading'
import { Records } from './Records'
import { Content, Dashboard, Reports, Students, TeacherHome } from './Teacher'
import { Back, Btn, Carousel, Empty } from './ui'

const S = [['home', '홈'], ['rec', '내 기록'], ['set', '설정']] as const
const T = [['home', '수업'], ['dash', '대시보드'], ['report', '리포트'], ['students', '학생'], ['content', '콘텐츠'], ['set', '설정']] as const

export default function App() {
  const d = useData(); const [v, setV] = useState('home'); const [task, setTask] = useState<{ k: 'flash' | 'test' | 'write' | 'read' | 'review'; id: string } | null>(null)
  useEffect(() => { load() }, [])
  useEffect(() => { applyTheme(d.theme) }, [d.theme])
  useEffect(() => { setV('home'); setTask(null) }, [d.role])
  if (!d.ready) return <div className="center mute" style={{ paddingTop: 120 }}>불러오는 중…</div>
  if (!d.role) return <Login />
  const nav = d.role === 'student' ? S : T
  const due = d.cards.filter((c) => c.box <= 5 && c.due <= Date.now()).length
  const items = [
    ...(due > 0 ? [{ key: 'rv', title: `오늘 복습 ${due}개`, sub: `오답 복습 · ${d.name}`, onEnter: () => setTask({ k: 'review', id: '' }) }] : []),
    ...d.wordSets.map((s) => ({ key: 'w' + s.id, title: s.title, sub: `단어 · ${d.name}`, onEnter: () => setTask({ k: 'flash', id: s.id }) })),
    ...d.wsets.map((s) => ({ key: 'e' + s.id, title: s.title, sub: `영작 ${d.subs.some((x) => x.setId === s.id) ? '(제출 완료)' : '평가'} · ${d.name}`, onEnter: () => setTask({ k: 'write', id: s.id }) })),
    ...d.passages.map((p) => ({ key: 'r' + p.id, title: p.title, sub: `리딩 · ${d.name}`, onEnter: () => setTask({ k: 'read', id: p.id }) })),
  ]
  return <>
    <div className="hdr"><h1>영어 멘토링 · {d.role === 'student' ? d.name : '선생님'}</h1><Btn sm onClick={logout}>나가기</Btn></div>
    {!task && <div className="nav">{nav.map(([k, l]) => <button key={k} className={v === k || false ? 'on' : ''} onClick={() => { setV(k); setTask(null) }}>{l}</button>)}</div>}
    <main key={v + d.role}>
      {d.role === 'student' && <>
        {v === 'home' && !task && (items.length ? <Carousel items={items} /> : <Empty>아직 배정된 멘토링 과제가 없습니다. 선생님이 배정하면 여기에 카드로 나타납니다.</Empty>)}
        {v === 'home' && task?.k === 'flash' && <><Back onClick={() => setTask(null)} title="단어 외우기" /><Flash s={d.wordSets.find((x) => x.id === task.id)!} done={() => setTask({ k: 'test', id: task.id })} /></>}
        {v === 'home' && task?.k === 'test' && <Test s={d.wordSets.find((x) => x.id === task.id)!} done={() => setTask(null)} />}
        {v === 'home' && task?.k === 'write' && <WritePage s={d.wsets.find((x) => x.id === task.id)!} back={() => setTask(null)} />}
        {v === 'home' && task?.k === 'read' && <Read p={d.passages.find((x) => x.id === task.id)!} back={() => setTask(null)} />}
        {v === 'home' && task?.k === 'review' && <Review back={() => setTask(null)} />}
        {v === 'rec' && <Records />}
      </>}
      {d.role === 'teacher' && <>{v === 'home' && <TeacherHome />}{v === 'dash' && <Dashboard />}{v === 'report' && <Reports />}{v === 'content' && <Content />}{v === 'students' && <Students />}</>}
      {v === 'set' && <Settings />}
    </main></>
}
