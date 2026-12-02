import { useSyncExternalStore } from 'react'

export type Word = { id: string; en: string; ko: string; img?: string }
export type WordSet = { id: string; title: string; words: Word[] }
export type Card = { id: string; en: string; ko: string; img?: string; box: number; due: number }
export type Student = { id: string; name: string; code: string; wordSetIds: string[]; wsetIds: string[] }
export type TestRec = { at: number; setTitle: string; total: number; correct: number }
export type Prompt = { id: string; dir: 'ko2en' | 'en2ko'; text: string; models: string[] }
export type WSet = { id: string; title: string; grammar: string; prompts: Prompt[] }
export type Fb = { score: number; corrected: string; usedGrammar: string; better: string; comment: string; ai: boolean }
export type Sub = { id: string; studentId?: string; at: number; setId: string; setTitle: string; items: { prompt: Prompt; answer: string; fb: Fb }[]; avg: number }
export type Q = { q: string; choices: string[]; answer: number }
export type Passage = { id: string; title: string; text: string; questions: Q[] }
export type ReadRec = { at: number; title: string; total: number; correct: number }
export type Act = { at: number; kind: 'flash' | 'test' | 'review' | 'write' | 'read'; text: string; score?: number }
export type Progress = { cards: Card[]; tests: TestRec[]; reads: ReadRec[]; acts: Act[] }
export type Data = {
  role: 'student' | 'teacher' | null; ready: boolean; theme: number; name: string; hasHook: boolean; hasKey: boolean
  students: Student[]; allProg: Record<string, Progress>
  wordSets: WordSet[]; cards: Card[]; tests: TestRec[]
  wsets: WSet[]; subs: Sub[]; passages: Passage[]; reads: ReadRec[]; acts: Act[]
}
export const uid = () => Math.random().toString(36).slice(2, 10)
const API = 'https://yupujshqgueakoqbfyvd.supabase.co/functions/v1/api'
const SKEY = 'em-session-v2'
let session: { token: string; role: 'student' | 'teacher' } | null = null
try { session = JSON.parse(localStorage.getItem(SKEY) || 'null') } catch { session = null }
let theme = 1
try { theme = Number(localStorage.getItem('em-theme') ?? 1) || 1 } catch { /* */ }

export async function api<T = any>(action: string, body: Record<string, unknown> = {}): Promise<T> {
  const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, token: session?.token, ...body }) })
  const j = await r.json().catch(() => ({ error: '서버에 연결할 수 없습니다.' }))
  if (!r.ok) { if (r.status === 401 && session && action !== 'studentLogin' && action !== 'teacherLogin') { logout() } throw new Error(j.error || '오류가 발생했습니다.') }
  return j
}

const empty = (): Data => ({ role: null, ready: false, theme, name: '', hasHook: false, hasKey: false, students: [], allProg: {}, wordSets: [], cards: [], tests: [], wsets: [], subs: [], passages: [], reads: [], acts: [] })
let data: Data = empty()
const subs = new Set<() => void>()
const emit = () => subs.forEach((f) => f())
let timer: ReturnType<typeof setTimeout> | undefined
function scheduleSync() {
  if (!session) return
  clearTimeout(timer)
  timer = setTimeout(() => {
    if (!session) return
    if (session.role === 'student') api('putProgress', { data: { cards: data.cards, tests: data.tests, reads: data.reads, acts: data.acts.slice(-300) } }).catch(() => {})
    else api('saveContent', { content: { wordSets: data.wordSets, wsets: data.wsets, passages: data.passages } }).catch(() => {})
  }, 700)
}
export function update(fn: (d: Data) => void) {
  const next = structuredClone(data); fn(next); data = next
  if (next.theme !== theme) { theme = next.theme; try { localStorage.setItem('em-theme', String(theme)) } catch { /* */ } }
  scheduleSync(); emit()
}
export const useData = () => useSyncExternalStore((cb) => { subs.add(cb); return () => subs.delete(cb) }, () => data)
export const getData = () => data
export const hasSession = () => !!session

export async function load() {
  if (!session) { data = { ...empty(), ready: true }; emit(); return }
  try {
    if (session.role === 'student') {
      const m = await api('studentMe')
      data = { ...empty(), role: 'student', ready: true, name: m.name, wordSets: m.wordSets, wsets: m.wsets, passages: m.passages, subs: m.subs,
        cards: m.progress?.cards ?? [], tests: m.progress?.tests ?? [], reads: m.progress?.reads ?? [], acts: m.progress?.acts ?? [] }
    } else {
      const m = await api('teacherAll')
      data = { ...empty(), role: 'teacher', ready: true, name: '선생님', ...m.content, students: m.students, allProg: m.progress, subs: m.subs, hasHook: m.hasHook, hasKey: m.hasKey }
    }
  } catch { if (session) { data = { ...empty(), ready: true } } }
  emit()
}
export async function enter(token: string, role: 'student' | 'teacher') {
  session = { token, role }; try { localStorage.setItem(SKEY, JSON.stringify(session)) } catch { /* */ }
  await load()
}
export function logout() {
  session = null; try { localStorage.removeItem(SKEY) } catch { /* */ }
  data = { ...empty(), ready: true }; emit()
}

export const logAct = (d: Data, a: Omit<Act, 'at'> & { detail?: string }) => {
  const { detail, ...rest } = a
  d.acts.push({ at: Date.now(), ...rest }); if (d.acts.length > 2000) d.acts.shift()
  if (session?.role === 'student') api('notify', { text: a.text, detail }).catch(() => {})
}
