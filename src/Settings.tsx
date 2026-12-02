import { useState } from 'react'
import { THEMES, applyTheme } from './themes'
import { update, useData, api, load } from './store'
import { Btn } from './ui'

export function Settings() {
  const d = useData(); const [old, setOld] = useState(''); const [np, setNp] = useState(''); const [hook, setHook] = useState(''); const [key, setKey] = useState(''); const [msg, setMsg] = useState('')
  const save = async (b: Record<string, string>, ok: string) => { try { await api('saveSettings', b); await load(); setMsg(ok) } catch (e) { setMsg((e as Error).message) } }
  return <div className="view">
    <h3>색 조합</h3>
    <div className="sw">{THEMES.map((t, i) => <button key={i} className={d.theme === i ? 'on' : ''} onClick={() => { update((x) => { x.theme = i }); applyTheme(i) }}>
      <i>{[0, 1, 4, 5].map((k) => <b key={k} style={{ background: t.c[k] }} />)}</i>{i + 1}. {t.name}</button>)}</div>
    {d.role === 'teacher' && <>
      <h3>Google Chat 알림 {d.hasHook && <span className="tag">등록됨</span>}</h3>
      <p className="mute">Google Chat 스페이스 → 앱 및 통합 → 웹훅 추가에서 만든 주소를 붙여 넣으세요. 학생의 시험·영작 제출이 이름과 함께 이 스페이스로 갑니다. 주소는 서버에만 저장되고 학생에게 보이지 않습니다.</p>
      <input id="hook" className="inp" type="password" placeholder="https://chat.googleapis.com/v1/spaces/..." value={hook} onChange={(e) => setHook(e.target.value)} />
      <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
        <Btn sm pr disabled={!hook.trim()} onClick={() => { save({ hook }, '웹훅을 저장했습니다.'); setHook('') }}>저장</Btn>
        <Btn sm disabled={!d.hasHook} onClick={async () => { try { const r = await api('testChat'); setMsg(r.ok ? '보냈습니다. Google Chat을 확인해 주세요.' : '보내지 못했습니다. 주소를 확인해 주세요.') } catch (e) { setMsg((e as Error).message) } }}>테스트 알림</Btn>
        {d.hasHook && <Btn sm onClick={() => save({ hook: '' }, '웹훅을 지웠습니다.')}>지우기</Btn>}</div>
      <h3>AI 채점 (Gemini 키) {d.hasKey && <span className="tag">등록됨</span>}</h3>
      <p className="mute">키는 서버에만 저장됩니다. 등록하지 않으면 임시 채점(모범 답안과 겹치는 단어 비율)으로 동작합니다.</p>
      <input id="gkey" className="inp" type="password" placeholder="AIza..." value={key} onChange={(e) => setKey(e.target.value)} />
      <div style={{ marginTop: 8, display: 'flex', gap: 8 }}><Btn sm pr disabled={!key.trim()} onClick={() => { save({ geminiKey: key }, 'Gemini 키를 저장했습니다.'); setKey('') }}>저장</Btn>{d.hasKey && <Btn sm onClick={() => save({ geminiKey: '' }, '키를 지웠습니다.')}>지우기</Btn>}</div>
      <h3>선생님 비밀번호 바꾸기</h3>
      <input id="oldpw" className="inp" type="password" placeholder="현재 비밀번호" value={old} onChange={(e) => setOld(e.target.value)} />
      <input id="newpw" className="inp" style={{ marginTop: 8 }} type="password" placeholder="새 비밀번호 (6자 이상)" value={np} onChange={(e) => setNp(e.target.value)} />
      <div style={{ marginTop: 8 }}><Btn sm pr disabled={!old || np.length < 6} onClick={async () => { try { await api('changePasscode', { old, passcode: np }); setOld(''); setNp(''); setMsg('비밀번호를 바꿨습니다. 다른 기기의 로그인은 풀립니다.') } catch (e) { setMsg((e as Error).message) } }}>바꾸기</Btn></div>
      {msg && <p className="ok">{msg}</p>}</>}
  </div>
}
