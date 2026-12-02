export type Theme = { name: string; c: [string, string, string, string, string, string] }
export const THEMES: Theme[] = [
  { name: '먹과 종이', c: ['#FFFFFF', '#F3F3F1', '#111111', '#6B6B6B', '#1F4FD8', '#F2C94C'] },
  { name: '숲 노트', c: ['#FAFAF6', '#EDF1EA', '#1A2B22', '#5E6E64', '#2F6B4F', '#E3A23B'] },
  { name: '깊은 남색', c: ['#F7F8FB', '#EBEEF5', '#141A2E', '#5A6275', '#23336E', '#E86A5C'] },
  { name: '라일락', c: ['#FBFAFE', '#F0EDFA', '#221B33', '#6B6480', '#6A4FC9', '#F0B13C'] },
  { name: '테라코타', c: ['#FFFBF7', '#F5EBE3', '#2A1C16', '#7A6559', '#B8532F', '#2F7A78'] },
  { name: '바다', c: ['#F7FBFC', '#E4F1F3', '#0F2A33', '#557079', '#0E7C8C', '#F28C38'] },
  { name: '체리', c: ['#FFFFFF', '#FBEEF0', '#1E1416', '#6E5E61', '#C42E48', '#F5B700'] },
  { name: '밤 공부', c: ['#15171C', '#20242C', '#E8EAED', '#9AA0AA', '#7AA2FF', '#F4C46A'] },
  { name: '세이지', c: ['#F8F8F3', '#ECEEE3', '#23261E', '#686C5E', '#5E7040', '#D9A21B'] },
  { name: '모노 + 연두', c: ['#FFFFFF', '#F2F2F2', '#0A0A0A', '#707070', '#0A0A0A', '#C6F432'] },
]
const lum = (h: string) => {
  const n = parseInt(h.slice(1), 16)
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 })
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}
const on = (h: string) => (lum(h) > 0.4 ? '#111111' : '#FFFFFF')
export function applyTheme(i: number) {
  const t = THEMES[i] ?? THEMES[1]
  const [bg, sf, ink, mute, pr, ac] = t.c
  const s = document.documentElement.style
  s.setProperty('--bg', bg); s.setProperty('--sf', sf); s.setProperty('--ink', ink); s.setProperty('--mute', mute)
  s.setProperty('--pr', pr); s.setProperty('--ac', ac); s.setProperty('--on-pr', on(pr)); s.setProperty('--on-ac', on(ac))
  s.setProperty('--line', `color-mix(in srgb, ${sf} 82%, ${ink})`)
  s.setProperty('--ok', '#2E8B57'); s.setProperty('--bad', '#C8473B')
  document.documentElement.style.colorScheme = lum(bg) < 0.2 ? 'dark' : 'light'
}
