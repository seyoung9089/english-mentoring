import { useEffect, useState } from 'react'
import { useData, load, logout } from './store'
import { Login } from './Login'
import { applyTheme } from './themes'
import { Settings } from './Settings'
import { Words, Review } from './Words'
import { Writings } from './Writing'
import { Readings } from './Reading'
import { Records, streak } from './Records'
import { Content, Dashboard, Reports, Students, TeacherHome } from './Teacher'
import { Btn, Carousel } from './ui'

const S = [['home', '홈'], ['words', '단어'], ['write', '영작'], ['read', '리딩'], ['rec', '내 기록'], ['set', '설정']] as const
const T = [['home', '수업'], ['dash', '대시보드'], ['report', '리포트'], ['students', '학생'], ['content', '콘텐츠'], ['set', '설정']] as const

export default function App() {
  const d = useData(); const [v, setV] = useState('home')
  useEffect(() => { load() }, [])
  useEffect(() => { applyTheme(d.theme) }, [d.theme])
  useEffect(() => { setV('home') }, [d.role])
  if (!d.ready) return <div className="center mute" style={{ paddingTop: 120 }}>불러오는 중…</div>
  if (!d.role) return <Login />
  const nav = d.role === 'student' ? S : T
  const due = d.cards.filter((c) => c.box <= 5 && c.due <= Date.now()).length
  return <>
    <div className="hdr"><h1>영어 멘토링 · {d.role === 'student' ? d.name : '선생님'}</h1><Btn sm onClick={logout}>나가기</Btn></div>
    {v !== 'review' && <div className="nav">{nav.map(([k, l]) => <button key={k} className={v === k || (k === 'home' && v === 'menu') ? 'on' : ''} onClick={() => setV(k)}>{l}</button>)}</div>}
    <main key={v + d.role}>
      {d.role === 'student' && <>
        {v === 'home' && <Carousel items={[{ key: 'm', title: '영어 멘토링', sub: d.name, onEnter: () => setV('menu') }]} />}
        {v === 'menu' && <div className="view stagger"><div className="card"><b>안녕하세요, {d.name}님</b><div className="mute">연속 학습 {streak(d)}일</div></div>
          {due > 0 && <div className="row" onClick={() => setV('review')}><span>오늘 복습할 단어 {due}개</span><span className="tag">복습</span></div>}
          <div className="row" onClick={() => setV('words')}><span>단어 외우기·시험</span><span>→</span></div><div className="row" onClick={() => setV('write')}><span>영작 평가</span><span>→</span></div>{d.passages.length > 0 && <div className="row" onClick={() => setV('read')}><span>리딩</span><span>→</span></div>}</div>}
        {v === 'words' && <Words go={setV} />}{v === 'review' && <Review back={() => setV('words')} />}
        {v === 'write' && <Writings />}{v === 'read' && <Readings />}{v === 'rec' && <Records />}
      </>}
      {d.role === 'teacher' && <>{v === 'home' && <TeacherHome />}{v === 'dash' && <Dashboard />}{v === 'report' && <Reports />}{v === 'content' && <Content />}{v === 'students' && <Students />}</>}
      {v === 'set' && <Settings />}
    </main></>
}
