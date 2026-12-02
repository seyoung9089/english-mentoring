import { useEffect, useState } from 'react'
import { api, enter } from './store'
import { Btn } from './ui'

export function Login() {
  const [tab, setTab] = useState<'s' | 't'>('s'); const [code, setCode] = useState(''); const [pw, setPw] = useState(''); const [pw2, setPw2] = useState('')
  const [has, setHas] = useState<boolean | null>(null); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false)
  useEffect(() => { api('status').then((r) => setHas(r.hasTeacher)).catch(() => setErr('서버에 연결할 수 없습니다.')) }, [])
  const go = async () => {
    setBusy(true); setErr('')
    try {
      if (tab === 's') { const r = await api('studentLogin', { code }); await enter(r.token, 'student') }
      else if (has) { const r = await api('teacherLogin', { passcode: pw }); await enter(r.token, 'teacher') }
      else { if (pw !== pw2) throw new Error('비밀번호가 서로 다릅니다.'); const r = await api('teacherSetup', { passcode: pw }); await enter(r.token, 'teacher') }
    } catch (e) { setErr((e as Error).message) }
    setBusy(false)
  }
  return <div className="view" style={{ paddingTop: 60 }}>
    <h1 style={{ fontSize: 26, letterSpacing: '-.02em' }}>영어 멘토링</h1>
    <div className="nav"><button className={tab === 's' ? 'on' : ''} onClick={() => { setTab('s'); setErr('') }}>학생</button><button className={tab === 't' ? 'on' : ''} onClick={() => { setTab('t'); setErr('') }}>선생님</button></div>
    <form onSubmit={(e) => { e.preventDefault(); go() }}>
      {tab === 's' ? <><p className="mute">선생님이 알려 준 6자리 코드를 입력하세요.</p>
        <input id="code" className="inp" style={{ textAlign: 'center', fontSize: 22, letterSpacing: 4, textTransform: 'uppercase' }} maxLength={6} value={code} onChange={(e) => setCode(e.target.value)} placeholder="CODE" autoFocus /></>
        : <>{has === false && <p className="mute">처음 사용하시네요. 선생님 비밀번호를 만들어 주세요 (6자 이상).</p>}
          <input id="pw" className="inp" type="password" placeholder="비밀번호" value={pw} onChange={(e) => setPw(e.target.value)} />
          {has === false && <input id="pw2" className="inp" style={{ marginTop: 8 }} type="password" placeholder="비밀번호 확인" value={pw2} onChange={(e) => setPw2(e.target.value)} />}</>}
      {err && <p className="bad">{err}</p>}
      <Btn pr style={{ width: '100%', marginTop: 12 }} disabled={busy || (tab === 't' && has === null) || (tab === 's' ? code.trim().length < 4 : !pw)}>{busy ? '확인 중…' : tab === 't' && has === false ? '만들고 시작' : '들어가기'}</Btn>
    </form></div>
}
