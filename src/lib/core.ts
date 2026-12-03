// DKO와 같은 규칙 · 계산 (DKO 앱의 st99.js / store.js와 똑같이 맞춰요)
export type Work = {
  id: string; studio: string; title: string; desc?: string; cat?: string; tags?: string[]; kind: 'code' | 'link'; url?: string
  cover?: { e?: string; c?: [string, string]; img?: string }; shots?: string[]; price?: number; likes?: Record<string, number>
  stars?: Record<string, number>; plays?: number; ver?: number; notes?: { v: number; t: string; at: number }[]; createdAt?: number
  updatedAt?: number; pick?: boolean; sales?: Record<string, { at: number; p: number }>; by?: string; remix?: boolean; parts?: number; size?: number
  [k: string]: any
}
export type Road = { id: string; t: string; d?: string; st: 'plan' | 'doing' | 'test' | 'done'; due?: string; p?: number; w?: string | null; pub?: boolean; fans?: Record<string, number>; at?: number; doneAt?: number }
export type Studio = {
  id: string; name: string; emoji?: string; logo?: string | null; col?: [string, string]; bio?: string; members?: string[]; site?: string
  by?: string; followers?: Record<string, number>; verified?: boolean; createdAt?: number; road?: Road[]; live?: { on: number; by: string; i: number; at: number; rx?: Record<string, number> } | null
  [k: string]: any
}
export type Comment = { id: string; w: string; uid: string; t: string; at: number; re?: string; fb?: string; st?: string; ups?: Record<string, number>; stk?: string; img?: string; [k: string]: any }
export type Member = { id: string; uid?: string; nick?: string; coins?: number; owned?: Record<string, boolean>; stApps?: string[]; auth?: string; banned?: boolean; banUntil?: number; [k: string]: any }

export const ST_CAT: [string, string][] = [['all', '전체'], ['game', '게임'], ['tool', '도구'], ['art', '아트'], ['web', '웹사이트'], ['lab', '실험']]
export const ST_COL: [string, string][] = [['#FF8A3D', '#C93800'], ['#5B8CFF', '#2B3FB8'], ['#9B6BFF', '#4A22B8'], ['#29C27F', '#0E7A4E'], ['#FF5C8A', '#A8174A'], ['#FFC233', '#B05A00'], ['#22C3E6', '#0A6A8A'], ['#3A3F52', '#141824']]
export const catL = (k?: string) => (ST_CAT.find(x => x[0] === k) || ST_CAT[1])[1]
export const isGame = (w: Work) => w.cat === 'game'
export const avg = (w: Work) => { const S = Object.values(w.stars || {}); return S.length ? S.reduce((a, b) => a + b, 0) / S.length : 0 }
export const nStars = (w: Work) => Object.keys(w.stars || {}).length
export const nLikes = (w: Work) => Object.keys(w.likes || {}).length
export const score = (w: Work) => { const L = nLikes(w), P = +(w.plays || 0), S = Object.values(w.stars || {}); const sa = S.length ? S.reduce((a, b) => a + b, 0) / S.length : 0; const age = (Date.now() - (w.createdAt || 0)) / 86400000; return (L * 3 + P * 0.5 + sa * S.length * 2 + (w.pick ? 40 : 0)) / Math.pow(age + 2, 0.6) }
export const rank = (L: Work[]) => [...L].sort((a, b) => score(b) - score(a))
export const day = () => Math.floor(Date.now() / 86400000)
export const pick = <T,>(L: T[], n: number, seed = day()) => { const A = [...L]; let s = seed + 7; for (let i = A.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor(s / 233280 * (i + 1)); [A[i], A[j]] = [A[j], A[i]] } return A.slice(0, n) }
export const price = (w?: Work) => Math.max(0, +((w && w.price) || 0))
export const canEdit = (uid: string | null, isAdmin: boolean, S?: Studio) => !!S && (S.by === uid || (S.members || []).includes(uid || '') || isAdmin)
export const owns = (me: Member | null, uid: string | null, isAdmin: boolean, w: Work, S?: Studio) => {
  if (!price(w)) return true; if (!me) return false; if (w.by === uid || isAdmin) return true; if (S && canEdit(uid, isAdmin, S)) return true
  return !!(me.owned || {})['app:' + w.id] || !!(w.sales || {})[uid || '']
}
export const fnum = (n: number) => n >= 10000 ? (n / 10000).toFixed(n >= 100000 ? 0 : 1).replace(/\.0$/, '') + '만' : n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, '') + '천' : String(n)
export const ago = (t?: number) => { if (!t) return ''; const s = (Date.now() - t) / 1000; if (s < 60) return '방금'; if (s < 3600) return Math.floor(s / 60) + '분 전'; if (s < 86400) return Math.floor(s / 3600) + '시간 전'; if (s < 86400 * 30) return Math.floor(s / 86400) + '일 전'; const d = new Date(t); return (d.getMonth() + 1) + '월 ' + d.getDate() + '일' }
export const bytes = (n?: number) => !n ? '' : n > 1048576 ? (n / 1048576).toFixed(1) + 'MB' : Math.max(1, Math.round(n / 1024)) + 'KB'

/* 로드맵 */
export const RD_ST: Record<string, { l: string; c: string }> = { plan: { l: '계획', c: '#9DB4FF' }, doing: { l: '진행 중', c: '#7DD3FF' }, test: { l: '테스트', c: '#C4A6FF' }, done: { l: '완료', c: '#6FE3B0' } }
export const roadPub = (S?: Studio) => (Array.isArray(S && S.road) ? S!.road! : []).filter(x => x.pub !== false)
export const roadFans = (x: Road) => Object.keys(x.fans || {}).length
export const roadProg = (L: Road[]) => L.length ? Math.round(L.reduce((a, x) => a + (x.st === 'done' ? 100 : +(x.p || 0)), 0) / L.length) : 0
export const liveOn = (S?: Studio) => !!(S && S.live && S.live.on && Date.now() - (S.live.at || 0) < 3 * 3600000)
export const dueL = (v?: string) => { if (!v) return '시기 미정'; const [y, m] = String(v).split('-').map(Number); const d = new Date(); return (y !== d.getFullYear() ? y + '년 ' : '') + m + '월' }

/* 로그인: DKO와 같은 계정 */
const ADMINS = [{ id: 'LKH', alias: ['lkh', '야건'] }, { id: 'Thre3ric', alias: ['thre3ric', 'threr3ic', '트릭이'] }]
export const normKey = (s: string) => (s || '').normalize('NFC').trim().toLowerCase()
export const accountKey = (s: string) => { const a = ADMINS.find(a => a.alias.includes(normKey(s))); return a ? normKey(a.id) : normKey(s) }
function b32(str: string) { const A = 'abcdefghijklmnopqrstuvwxyz234567'; const bs = new TextEncoder().encode(str); let bits = 0, val = 0, out = ''; for (const b of bs) { val = ((val << 8) | b) & 0xffff; bits += 8; while (bits >= 5) { out += A[(val >>> (bits - 5)) & 31]; bits -= 5 } } if (bits > 0) out += A[(val << (5 - bits)) & 31]; return out }
export const emailOf = (key: string) => 'u' + b32(key) + '@dko-crew.app'
export const padPw = (pw: string) => 'dko:' + pw + ':crew'
export const isBanned = (m?: Member | null) => !!(m && m.banned && (!m.banUntil || Date.now() < m.banUntil))
