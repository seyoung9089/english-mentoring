import { useEffect, useState, type ReactNode } from 'react'
export const Btn = ({ pr, sm, ...p }: React.ButtonHTMLAttributes<HTMLButtonElement> & { pr?: boolean; sm?: boolean }) =>
  <button {...p} className={`btn ${pr ? 'pr' : ''} ${sm ? 'sm' : ''} ${p.className ?? ''}`} />
export const Bar = ({ v }: { v: number }) => <div className="bar"><i style={{ width: `${Math.round(v * 100)}%` }} /></div>
export const Back = ({ onClick, title }: { onClick: () => void; title: string }) =>
  <div className="hdr" style={{ position: 'static', padding: '4px 0 8px' }}><Btn sm onClick={onClick}>← 뒤로</Btn><h1 style={{ fontSize: 17 }}>{title}</h1></div>
export const Empty = ({ children }: { children: ReactNode }) => <div className="card center mute">{children}</div>

export type CardItem = { key: string; title: string; sub: string; onEnter: () => void }
let lastIdx = 0
export function Carousel({ items }: { items: CardItem[] }) {
  const [i, setI0] = useState(lastIdx); const setI = (v: number) => { lastIdx = v; setI0(v) }; const [x0, setX0] = useState<number | null>(null)
  const n = items.length; const k = Math.min(i, Math.max(0, n - 1)); const it = items[k]
  const go = (d: number) => setI((k + d + n) % n)
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (n > 1 && (e.target as HTMLElement).tagName !== 'INPUT') { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1) } }
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h)
  })
  if (!it) return null
  return <div className="view">
    <div className="stage" onTouchStart={(e) => setX0(e.touches[0].clientX)} onTouchEnd={(e) => { if (x0 !== null && n > 1) { const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1) } setX0(null) }}>
      {n > 1 ? <button className="arrow" aria-label="이전" onClick={() => go(-1)}>‹</button> : <span className="arrow-gap" />}
      <button key={it.key} className="mcard pop" onClick={it.onEnter}>
        <span className="mtitle">{it.title}</span>
        <span className="mline" />
        <span className="msub">{it.sub}</span>
        <span className="menter" aria-hidden>›</span>
      </button>
      {n > 1 ? <button className="arrow" aria-label="다음" onClick={() => go(1)}>›</button> : <span className="arrow-gap" />}
    </div>
    {n > 1 && <div className="dots">{items.map((x, j) => <i key={x.key} className={j === k ? 'on' : ''} />)}<span className="mute">{k + 1} / {n}</span></div>}
  </div>
}
