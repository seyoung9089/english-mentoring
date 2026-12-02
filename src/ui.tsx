import type { ReactNode } from 'react'
export const Btn = ({ pr, sm, ...p }: React.ButtonHTMLAttributes<HTMLButtonElement> & { pr?: boolean; sm?: boolean }) =>
  <button {...p} className={`btn ${pr ? 'pr' : ''} ${sm ? 'sm' : ''} ${p.className ?? ''}`} />
export const Bar = ({ v }: { v: number }) => <div className="bar"><i style={{ width: `${Math.round(v * 100)}%` }} /></div>
export const Back = ({ onClick, title }: { onClick: () => void; title: string }) =>
  <div className="hdr" style={{ position: 'static', padding: '4px 0 8px' }}><Btn sm onClick={onClick}>← 뒤로</Btn><h1 style={{ fontSize: 17 }}>{title}</h1></div>
export const Empty = ({ children }: { children: ReactNode }) => <div className="card center mute">{children}</div>
