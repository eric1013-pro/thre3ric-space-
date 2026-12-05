// 앱 전체 상태 · 동작 — STORE(보는 쪽)와 SPACE(만드는 쪽)가 같은 상태를 나눠 써요
// DKO와 같은 Firebase 문서를 같은 방식으로 고쳐요 (새 컬렉션 없이 DKO 규칙 안에서만 움직여요)
//  - 소식: workcm (w = 'news:스튜디오ID')  · 팀 채팅: workcm (w = 'team:스튜디오ID')
//  - 사진: workcode 'img_…' 문서에 넣고, 글에는 'wc:img_…'만 적어요 (목록이 가벼워요)
import { useSyncExternalStore } from 'react'
import type { Backend } from './backend'
import { createFirebase, createDemo } from './backend'
import { day, price, tcOf, rwOf, RW_DAY, RW_WORK_DAY, OFF_STUDIO, OFF_WORKS, type TcLog, type Comment, type Member, type Road, type Studio, type Work } from './core'
import { demoSeed, DEMO_ME } from './demo'

export type World = 'store' | 'space'
export type Theme = 'system' | 'dark' | 'light'
export type State = {
  boot: 'loading' | 'out' | 'in'
  mode: 'firebase' | 'demo' | null
  uid: string | null
  me: Member | null
  isAdmin: boolean
  works: Work[]
  studios: Studio[]
  cms: Comment[]
  members: Record<string, Member>
  toast: { id: number; t: string; kind?: 'ok' | 'err' | 'gold' } | null
  stReady: boolean
  world: World
  theme: Theme
  sid: string | null
}
// 시작 세계: ?store · 앱 링크(#/app/)는 STORE, /space/ 주소 · thre3ric-space- 저장소 · ?space · #/space는 SPACE
const startWorld = (): World => { try { const p = location.pathname, q = location.search, h = location.hash; if (/[?&]store\b/.test(q) || h.startsWith('#/app/') || h.startsWith('#/t3pay')) return 'store'; return /\/space(\/|$)/.test(p) || /thre3ric-space/.test(p) || /[?&]space\b/.test(q) || h.startsWith('#/space') ? 'space' : 'store' } catch { return 'store' } }
const ls = (k: string) => { try { return localStorage.getItem(k) } catch { return null } }
let S: State = { boot: 'loading', mode: null, uid: null, me: null, isAdmin: false, works: [], studios: [], cms: [], members: {}, toast: null, stReady: false, world: startWorld(), theme: (ls('e3-theme') as Theme) || 'dark', sid: ls('e3-sid') }
const L = new Set<() => void>()
const set = (p: Partial<State>) => { S = { ...S, ...p }; L.forEach(f => f()) }
export const getState = () => S
export function useStore<T>(sel: (s: State) => T): T { return useSyncExternalStore(f => { L.add(f); return () => L.delete(f) }, () => sel(S)) }

let B: Backend | null = null
let offs: (() => void)[] = []
/** 실제 서비스 주소가 아니면(미리보기 · 아티팩트) 예시 데이터로 움직여요 */
const PROD = ['eric1013-pro.github.io', 'overwatche3-6508d.web.app', 'overwatche3-6508d.firebaseapp.com']
export const isDemo = () => /[?&]demo\b/.test(location.search) || location.hash.includes('demo') || !PROD.includes(location.hostname)

/* ── 테마 ── */
const mq = typeof matchMedia !== 'undefined' ? matchMedia('(prefers-color-scheme: light)') : null
export function applyTheme(t = S.theme) {
  const light = t === 'light' || (t === 'system' && !!mq && mq.matches)
  const R = document.documentElement
  R.dataset.theme = light ? 'light' : 'dark'; R.style.colorScheme = light ? 'light' : 'dark'; R.classList.toggle('dark', !light)
  const meta = document.querySelector('meta[name=theme-color]'); if (meta) meta.setAttribute('content', light ? (S.world === 'space' ? '#F3F4F7' : '#EDF4FC') : (S.world === 'space' ? '#0B0C0F' : '#020814'))
}
mq && mq.addEventListener?.('change', () => S.theme === 'system' && applyTheme())
export function setTheme(t: Theme) { try { localStorage.setItem('e3-theme', t) } catch { } set({ theme: t }); applyTheme(t) }
export function setWorld(w: World) { if (w === S.world) return; set({ world: w }); applyTheme(); navigator.vibrate?.(8) }
export function setSid(id: string) { try { localStorage.setItem('e3-sid', id) } catch { } set({ sid: id }) }

export async function boot() {
  applyTheme()
  try { B = isDemo() ? createDemo(demoSeed, DEMO_ME) : await createFirebase() }
  catch { B = createDemo(demoSeed, DEMO_ME) }
  set({ mode: B.mode })
  const m = await B.restore()
  if (m) start(m); else set({ boot: 'out' })
}
function start(m: Member) {
  offs.forEach(f => f()); offs = []
  set({ boot: 'in', uid: m.id, me: m, isAdmin: m.auth === 'admin' })
  offs.push(B!.sub('works', r => set({ works: [...OFF_WORKS, ...r.filter((x: Work) => !OFF_WORKS.some(o => o.id === x.id))] })))
  offs.push(B!.sub('studios', r => set({ studios: [OFF_STUDIO, ...r.filter((x: Studio) => x.id !== OFF_STUDIO.id)], stReady: true })))
  offs.push(B!.sub('workcm', r => set({ cms: r })))
  offs.push(B!.sub('members', r => { const o: Record<string, Member> = {}; r.forEach(x => (o[x.id] = x)); set({ members: o }) }))
  offs.push(B!.subDoc('members', m.id, x => x && set({ me: x })))
}
export async function login(id: string, pw: string) { const m = await B!.login(id, pw); start(m) }
export async function logout() { offs.forEach(f => f()); offs = []; await B!.logout(); set({ boot: 'out', uid: null, me: null, works: [], studios: [], cms: [], stReady: false }) }

let tid = 0
export const toast = (t: string, kind?: 'ok' | 'err' | 'gold') => { const id = ++tid; set({ toast: { id, t, kind } }); setTimeout(() => { if (S.toast && S.toast.id === id) set({ toast: null }) }, 2700) }
const now = () => Date.now()
const logAdd = (m: Member, e: TcLog) => [e, ...((m.tcLog || []) as TcLog[])].slice(0, 30)
const meMut = async (fn: (m: Member) => Partial<Member> | null) => { const m = S.me; if (!m) return false; const p = fn(m); if (!p) return false; set({ me: { ...m, ...p } }); try { await B!.update('members', m.id, p); return true } catch { toast('저장하지 못했어요. 연결을 확인해 주세요.', 'err'); return false } }

/* ── 사진 보관 (workcode 'img_…') ── */
const imgCache = new Map<string, Promise<string>>()
export async function putImg(dataUrl: string): Promise<string> {
  const id = 'img_' + now().toString(36) + Math.random().toString(36).slice(2, 7)
  await B!.set('workcode', id, { by: S.uid, n: 1, code: dataUrl, img: 1, at: now() })
  imgCache.set(id, Promise.resolve(dataUrl))
  return 'wc:' + id
}
export function getImg(ref: string): Promise<string> {
  if (!ref.startsWith('wc:')) return Promise.resolve(ref)
  const id = ref.slice(3)
  if (!imgCache.has(id)) imgCache.set(id, B!.get('workcode', id).then(d => (d && d.code) || '', () => { imgCache.delete(id); return '' }))
  return imgCache.get(id)!
}
const dropImg = (ref?: string | null) => { if (ref && ref.startsWith('wc:')) B!.remove('workcode', ref.slice(3)).catch(() => {}) }

/* ══════════ 보는 쪽 (STORE) ══════════ */
export const act = {
  async like(w: Work) { if (w.off) return; const L = { ...(w.likes || {}) }; if (L[S.uid!]) delete L[S.uid!]; else L[S.uid!] = now(); await B!.update('works', w.id, { likes: L }).catch(() => toast('반영하지 못했어요.', 'err')) },
  async star(w: Work, n: number) { if (w.off) return; await B!.update('works', w.id, { stars: { ...(w.stars || {}), [S.uid!]: n } }).catch(() => {}) },
  /** 실행 집계: 한 사람은 하루(한국 시간)에 한 번만 세요 */
  async play(w: Work) {
    if (w.off) return
    const d = day(), k = 'e3-pd-' + w.id
    const cur = S.works.find(x => x.id === w.id) || w
    if ((cur.pd || {})[S.uid!] === d) return
    try { if (localStorage.getItem(k) === String(d)) return; localStorage.setItem(k, String(d)) } catch { }
    await B!.bump('works', w.id, { plays: 1, ['ph.d' + d]: 1, ['pc.' + S.uid]: 1 }, { ['pd.' + S.uid]: d }).catch(() => {})
    // 하루 첫 실행: 리워드 2 (남의 작품만)
    act.reward(w, 2, '오늘 첫 실행').then(g => { if (g) toast('+' + g + ' THRE3RIC 리워드 · ' + w.title, 'ok') }).catch(() => {})
  },
  async code(id: string): Promise<string> { try { const d = await B!.get('workcode', id); if (!d) return ''; const n = +d.n || 1; if (n <= 1) return d.code || ''; const P = await Promise.all(Array.from({ length: n - 1 }, (_, i) => B!.get('workcode', id + '_p' + (i + 1)).catch(() => null))); return (d.code || '') + P.map(x => (x && x.code) || '').join('') } catch { return '' } },
  async comment(w: Work | { id: string }, t: string, x: { re?: string; fb?: string; bt?: string | null; rd?: string } = {}) { t = String(t || '').trim().slice(0, 300); if (!t) return false; try { await B!.add('workcm', { w: w.id, uid: S.uid, t, at: now(), ...(x.re ? { re: x.re } : {}), ...(x.fb ? { fb: x.fb, st: 'open', ups: {} } : {}), ...(x.bt ? { bt: x.bt, rd: x.rd || null } : {}) }); return true } catch { toast('올리지 못했어요.', 'err'); return false } },
  /** 리뷰 고치기: DKO 규칙상 남의 작품 글은 고칠 수 없어서, 새로 올리고 예전 것을 지워요 */
  async editComment(old: Comment, t: string) { t = String(t || '').trim().slice(0, 300); if (!t) return false; try { const { id, ...rest } = old; await B!.add('workcm', { ...rest, t, at: now(), ed: now() }); await B!.remove('workcm', id); return true } catch { toast('고치지 못했어요.', 'err'); return false } },
  /** DKO 밖에서 열었을 때: DKO 메인 채팅에 공유 카드를 직접 보내요 (DKO와 같은 모양) */
  async shareChat(it: { k: string; lab: string; t: string; s?: string; link: any }, note: string, room = 'all') {
    const m = S.me || {} as any; const n = String(note || '').trim().slice(0, 200)
    try { await B!.add('messages', { uid: S.uid, nick: m.nick || '크루', pos: m.pos || null, tier: m.tier || null, div: m.div || 3, admin: false, room, text: (n ? n + ' · ' : '') + '[' + (it.lab || '공유') + '] ' + (it.t || ''), shr: { k: it.k, lab: it.lab, t: String(it.t || '').slice(0, 60), s: String(it.s || '').slice(0, 90), link: it.link || null }, ...(n ? { note: n } : {}), createdAt: Date.now() }); return true } catch { toast('보내지 못했어요. 잠시 뒤 다시 해 주세요.', 'err'); return false }
  },
  async uncomment(id: string) { const c = S.cms.find(x => x.id === id); await B!.remove('workcm', id).catch(() => toast('지우지 못했어요.', 'err')); if (c) dropImg(c.img) },
  /** 공감 · 반응 (ups 칸만 고쳐요 → DKO 규칙에서 누구나 가능) */
  async up(x: Comment, v: any = 1) { if (x.uid === S.uid && v === 1) return; const U = { ...(x.ups || {}) }; if (U[S.uid!] === v || (v === 1 && U[S.uid!])) delete U[S.uid!]; else U[S.uid!] = v; await B!.update('workcm', x.id, { ups: U }).catch(() => {}) },
  async toggleApp(id: string, on?: boolean) { let was = false; const ok = await meMut(m => { const L = Array.isArray(m.stApps) ? m.stApps : []; was = L.includes(id); const want = on == null ? !was : on; if (want === was) return null; return { stApps: want ? [id, ...L].slice(0, 24) : L.filter(x => x !== id) } }); if (ok && on == null) toast(was ? '내 앱에서 뺐어요' : '내 앱에 담았어요 · DKO에서도 바로 열려요', 'ok'); return ok },
  /** 앱 사기: 트릭 코인으로 결제해요 */
  async buy(w: Work) { const p = price(w); if (!p) return true; const ok = await meMut(m => { if ((m.owned || {})['app:' + w.id]) return null; if (tcOf(m) < p) return null; return { tc: tcOf(m) - p, tcLog: logAdd(m, { at: now(), n: -p, t: w.title, w: w.id }), owned: { ...(m.owned || {}), ['app:' + w.id]: true } } }); if (!ok) { toast('트릭 코인이 모자라요. 지갑에서 충전해 주세요.', 'err'); throw new Error('coins') } try { await B!.update('works', w.id, { sales: { ...(w.sales || {}), [S.uid!]: { at: now(), p, c: 'tc' } } }) } catch { } return true },
  /** 트릭 코인 충전: DKO의 D-ot으로 바꿔요 (10 D-ot = 1 TC, 큰 묶음은 덤) */
  async charge(pk: { tc: number; dot: number; bonus?: number }) {
    const ok = await meMut(m => { if ((m.coins || 0) < pk.dot) return null; return { coins: (m.coins || 0) - pk.dot, tc: tcOf(m) + pk.tc, tcLog: logAdd(m, { at: now(), n: pk.tc, t: 'D-ot ' + pk.dot.toLocaleString() + '로 충전' }) } })
    if (!ok) toast('D-ot이 모자라요. DKO에서 모으거나 충전해 주세요.', 'err'); return ok
  },
  /** THRE3RIC 리워드 적립: 작품이 보낸 요청(업적 · 기록) 또는 하루 첫 실행. 한도 안에서만 쌓여요. 받은 만큼을 돌려줘요 */
  async reward(w: Work | { id: string; title?: string; studio?: string; by?: string }, n: number, why: string): Promise<number> {
    if (!S.me || !S.uid) return 0
    const St = S.studios.find(x => x.id === (w as any).studio)
    if ((w as any).by === S.uid || (St && (St.by === S.uid || (St.members || []).includes(S.uid)))) return 0
    const d = day(); let got = 0
    await meMut(m => {
      const D = m.rwDay && m.rwDay.d === d ? m.rwDay : { d, n: 0, by: {} as Record<string, number> }
      const room = Math.min(RW_DAY - D.n, RW_WORK_DAY - (D.by[w.id] || 0))
      got = Math.max(0, Math.min(room, Math.round(+n || 0))); if (!got) return null
      const r = rwOf(m)
      return { rw: { pts: r.pts + got, all: r.all + got }, rwDay: { d, n: D.n + got, by: { ...D.by, [w.id]: (D.by[w.id] || 0) + got } }, rwLog: [{ at: now(), n: got, t: ((w as any).title || '작품') + ' · ' + String(why || '적립').slice(0, 30), w: w.id }, ...((m.rwLog || []) as TcLog[])].slice(0, 30) }
    })
    return got
  },
  /** 작품 안 결제 (게임이 보낸 요청 · 확인 창에서 밀어서 결제) */
  async pay(w: Work, n: number, item: string) {
    n = Math.max(1, Math.min(10000, Math.round(+n || 0)))
    const ok = await meMut(m => tcOf(m) < n ? null : { tc: tcOf(m) - n, tcLog: logAdd(m, { at: now(), n: -n, t: w.title + ' · ' + String(item || '아이템').slice(0, 30), w: w.id }) })
    if (ok && !w.off && !String(w.id).startsWith('test-')) B!.bump('works', w.id, { tcRev: n }, {}).catch(() => {})
    return ok
  },
  async follow(s: Studio) { if (s.off) return; const f = { ...(s.followers || {}) }; const on = !!f[S.uid!]; if (on) delete f[S.uid!]; else f[S.uid!] = now(); await B!.update('studios', s.id, { followers: f }).catch(() => {}); toast(on ? '팔로우를 풀었어요' : s.name + ' 팔로우 · 새 소식을 받아요', 'ok') },
  async fan(s: Studio, id: string) { const cur = S.studios.find(x => x.id === s.id) || s; const road = (cur.road || []).map((y: Road) => { if (y.id !== id) return y; const f = { ...(y.fans || {}) }; if (f[S.uid!]) delete f[S.uid!]; else f[S.uid!] = now(); return { ...y, fans: f } }); await B!.update('studios', s.id, { road }).catch(() => {}) },
  /** 테스터 참여 · 빠지기 (모집 중인 계획) */
  async joinTest(s: Studio, id: string) {
    const cur = S.studios.find(x => x.id === s.id) || s; let joined = false, full = false
    const road = (cur.road || []).map((y: Road) => { if (y.id !== id) return y; const f = { ...(y.ts || {}) }; if (f[S.uid!]) delete f[S.uid!]; else { if (y.cap && Object.keys(f).length >= y.cap) { full = true; return y } f[S.uid!] = now(); joined = true } return { ...y, ts: f } })
    if (full) { toast('정원이 다 찼어요', 'err'); return false }
    try { await B!.update('studios', s.id, { road }); toast(joined ? '테스터가 됐어요! 테스트 버전을 열 수 있어요' : '테스트에서 빠졌어요', 'ok'); return true } catch { toast('반영하지 못했어요.', 'err'); return false }
  },
  /** 테스트 빌드 코드 (workcode 'tb_계획ID') */
  async testCode(rid: string) { return act.code('tb_' + rid) },
  /** 프로필 사진 (내 DKO 회원 문서의 e3pic · 작은 JPEG) */
  async setPic(dataUrl: string | null) { const ok = await meMut(() => ({ e3pic: dataUrl })); if (ok) toast(dataUrl ? '프로필 사진을 바꿨어요' : '프로필 사진을 뺐어요', 'ok'); return ok },
}
export const studioOf = (w?: Work) => w ? S.studios.find(x => x.id === w.studio) : undefined

/* ══════════ 만드는 쪽 (SPACE) ══════════ */
export const ST_MAX = 15 * 1024 * 1024
const ST_CH = 280000 // 큰 코드는 28만 자씩 나눠 저장 (문서 하나 1MB 제한)
export const bytesOf = (s: string) => { try { return new Blob([s || '']).size } catch { return (s || '').length } }
async function putCode(id: string, by: string, code: string, oldN = 0) {
  const n = Math.max(1, Math.ceil(code.length / ST_CH))
  await B!.set('workcode', id, { by, n, code: code.slice(0, ST_CH) })
  for (let i = 1; i < n; i++) await B!.set('workcode', id + '_p' + i, { by, part: i, code: code.slice(i * ST_CH, (i + 1) * ST_CH) })
  for (let i = n; i < oldN; i++) B!.remove('workcode', id + '_p' + i).catch(() => {})
  return n
}
export type Draft = { studio: string; title: string; desc: string; cat: string; tags: string[]; kind: 'code' | 'link'; url: string; code?: string | null; file?: string; cover: { e: string; c: [string, string]; img?: string | null }; price: number; remix: boolean; shots: string[]; note?: string; orig?: boolean; og?: { since?: string; note?: string } | null }
export const RD_OK = ['plan', 'doing', 'test', 'done']
const rid = () => 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5)
const curS = (id: string) => S.studios.find(x => x.id === id)

export const space = {
  async studioSave(o: Partial<Studio>, id?: string) {
    const name = String(o.name || '').trim().slice(0, 24)
    if (name.length < 2) { toast('스튜디오 이름을 2자 이상 적어 주세요.', 'err'); return null }
    if (S.studios.some(x => x.id !== id && x.name.toLowerCase() === name.toLowerCase())) { toast('같은 이름의 스튜디오가 있어요.', 'err'); return null }
    const d: any = { name, emoji: o.emoji || '🎮', logo: o.logo || null, col: o.col || ['#EC4899', '#1F2937'], bio: String(o.bio || '').slice(0, 300), members: [...new Set([...(id ? [] : [S.uid!]), ...(o.members || [])])].slice(0, 12), site: String(o.site || '').slice(0, 200), roles: o.roles || {}, at: now() }
    try {
      if (id) { await B!.update('studios', id, d); toast('스튜디오를 저장했어요', 'ok'); return id }
      const nid = await B!.add('studios', { ...d, by: S.uid, followers: {}, createdAt: now(), verified: false, road: [] }); setSid(nid); toast('스튜디오를 열었어요!', 'ok'); return nid
    } catch { toast('저장하지 못했어요.', 'err'); return null }
  },
  async team(sid: string, members: string[], roles?: Record<string, string>) { try { await B!.update('studios', sid, { members: members.slice(0, 12), ...(roles ? { roles } : {}) }); return true } catch { toast('저장하지 못했어요.', 'err'); return false } },
  async workSave(W: Draft, id?: string) {
    const title = String(W.title || '').trim().slice(0, 40)
    if (!title) { toast('작품 이름을 적어 주세요.', 'err'); return null }
    if (!W.studio) { toast('올릴 스튜디오를 골라 주세요.', 'err'); return null }
    let url = ''
    if (W.kind === 'link') { url = String(W.url || '').trim(); if (!/^https:\/\//i.test(url)) { toast('링크는 https:// 로 시작해야 해요.', 'err'); return null } }
    const code = W.kind === 'code' ? String(W.code || '') : ''
    if (W.kind === 'code' && W.code != null) { if (code.trim().length < 20) { toast('코드를 넣어 주세요.', 'err'); return null } if (bytesOf(code) > ST_MAX) { toast('코드가 너무 커요 (최대 15MB).', 'err'); return null } }
    const old = id ? S.works.find(x => x.id === id) : undefined
    const o: any = { studio: W.studio, title, desc: String(W.desc || '').slice(0, 2000), cat: W.cat || 'game', tags: (W.tags || []).slice(0, 6), kind: W.kind, url, cover: W.cover, remix: W.remix !== false, pt: Math.max(0, Math.min(500, Math.round(+W.price || 0))), price: Math.max(0, Math.min(500, Math.round(+W.price || 0))) * 10, orig: !!W.orig, og: W.orig ? { since: String((W.og && W.og.since) || '').slice(0, 7), note: String((W.og && W.og.note) || '').slice(0, 400) } : null, shots: (W.shots || []).filter(x => typeof x === 'string' && x.startsWith('data:image/') && x.length < 260000).slice(0, 4), updatedAt: now() }
    if (W.kind === 'code' && W.code != null) o.size = bytesOf(code); else if (old) o.size = old.size || 0; else o.size = 0
    // 오리지널 심사: 새로 신청하거나 반려된 뒤 다시 신청하면 '심사 중', 이미 승인된 건 그대로, 끄면 지워요
    if (!W.orig) Object.assign(o, { ogSt: null, ogWhy: '' })
    else if (!(old && old.orig && (old.ogSt === 'ok' || old.ogSt === 'wait'))) Object.assign(o, { ogSt: 'wait', ogWhy: '', ogAt: now() })
    try {
      if (id && old) {
        const ver = (+(old.ver || 1)) + (W.note ? 1 : 0)
        await B!.update('works', id, { ...o, ver, notes: W.note ? [{ v: ver, t: String(W.note).slice(0, 200), at: now() }, ...(old.notes || [])].slice(0, 20) : (old.notes || []) })
        if (W.kind === 'code' && W.code != null) { const n = await putCode(id, old.by || S.uid!, code, old.parts || 1); await B!.update('works', id, { parts: n }).catch(() => {}) }
        toast(W.note ? 'v' + ver + '로 업데이트했어요' : '작품을 고쳤어요', 'ok'); return id
      }
      const nid = await B!.add('works', { ...o, by: S.uid, likes: {}, stars: {}, plays: 0, pd: {}, ver: 1, notes: [{ v: 1, t: W.note || '첫 공개', at: now() }], createdAt: now(), pick: false, from: null })
      if (W.kind === 'code') { const n = await putCode(nid, S.uid!, code, 0); await B!.update('works', nid, { parts: n }).catch(() => {}) }
      toast('작품을 올렸어요! 크루가 STORE에서 바로 열 수 있어요', 'ok'); return nid
    } catch { toast('올리지 못했어요. 연결을 확인해 주세요.', 'err'); return null }
  },
  async workDel(id: string) {
    const w = S.works.find(x => x.id === id); if (!w) return
    await B!.remove('works', id).catch(() => {}); B!.remove('workcode', id).catch(() => {})
    for (let i = 1; i < (w.parts || 1); i++) B!.remove('workcode', id + '_p' + i).catch(() => {})
    S.cms.filter(x => x.w === id).forEach(x => B!.remove('workcm', x.id).catch(() => {}))
    toast('작품을 내렸어요', 'ok')
  },
  /* 로드맵 */
  async rdSave(sid: string, x: Partial<Road>, quiet = false) {
    const St = curS(sid); if (!St) return null
    const t = String(x.t || '').trim().slice(0, 60); if (!t) { toast('계획 이름을 적어 주세요.', 'err'); return null }
    const L: Road[] = Array.isArray(St.road) ? St.road : []; const old = L.find(y => y.id === x.id); const n = now()
    const st = RD_OK.includes(x.st as string) ? x.st! : 'plan'
    const it: any = { id: x.id || rid(), t, d: String(x.d || '').slice(0, 600), st, ph: st === 'test' ? (x.ph || 'alpha') : null, due: x.due || '', p: Math.max(0, Math.min(100, Math.round(+(x.p || 0)))), w: x.w || null, pub: x.pub !== false, fans: (old && old.fans) || {}, at: (old && old.at) || n, up: n, by: (old && old.by) || S.uid, who: (x.who || []).slice(0, 12), ck: (x.ck || []).filter(c => c && String(c.t).trim()).slice(0, 20).map(c => ({ t: String(c.t).slice(0, 80), ok: !!c.ok })), from: x.from || (old && old.from) || null,
      rec: st === 'test' && !!x.rec, cap: Math.max(0, Math.min(99, +(x.cap || 0))), ts: (old && old.ts) || {}, tb: x.tb !== undefined ? x.tb : (old && old.tb) || null }
    if (st === 'done') { it.p = 100; it.doneAt = (old && old.doneAt) || n } else delete it.doneAt
    const road = old ? L.map(y => y.id === it.id ? it : y) : [...L, it]
    try { await B!.update('studios', sid, { road }) } catch { toast('저장하지 못했어요.', 'err'); return null }
    if (!quiet) toast(st === 'done' && (!old || old.st !== 'done') ? '완료! 보관함으로 옮겼어요' : old ? '로드맵을 고쳤어요' : '로드맵에 올렸어요', 'ok')
    return it.id as string
  },
  async rdDel(sid: string, id: string) { const St = curS(sid); if (!St) return; await B!.update('studios', sid, { road: (St.road || []).filter((y: Road) => y.id !== id) }).catch(() => {}); toast('로드맵에서 지웠어요') },
  async rdMove(sid: string, id: string, dir: number) { const St = curS(sid); if (!St) return; const L = [...(St.road || [])]; const i = L.findIndex((y: Road) => y.id === id), j = i + dir; if (i < 0 || j < 0 || j >= L.length) return; [L[i], L[j]] = [L[j], L[i]]; await B!.update('studios', sid, { road: L }).catch(() => {}) },
  /** 테스트 빌드 올리기: 코드는 workcode 'tb_계획ID'에, 계획에는 정보만 */
  async testBuild(sid: string, x: Road, o: { kind: 'code' | 'link'; code?: string; url?: string; note?: string }) {
    try {
      let tb: any
      if (o.kind === 'code') { const code = String(o.code || ''); if (code.trim().length < 20) { toast('코드를 넣어 주세요.', 'err'); return false } if (bytesOf(code) > ST_MAX) { toast('코드가 너무 커요 (최대 15MB).', 'err'); return false } const parts = await putCode('tb_' + x.id, S.uid!, code, (x.tb && x.tb.parts) || 0); tb = { kind: 'code', size: bytesOf(code), parts, v: ((x.tb && x.tb.v) || 0) + 1, at: now(), note: String(o.note || '').slice(0, 120) } }
      else { const url = String(o.url || '').trim(); if (!/^https:\/\//i.test(url)) { toast('https:// 주소를 넣어 주세요.', 'err'); return false } tb = { kind: 'link', url, v: ((x.tb && x.tb.v) || 0) + 1, at: now(), note: String(o.note || '').slice(0, 120) } }
      const id = await space.rdSave(sid, { ...x, tb }, true); if (id) toast('테스트 빌드 v' + tb.v + '을(를) 올렸어요 · 테스터가 바로 열 수 있어요', 'ok'); return !!id
    } catch { toast('올리지 못했어요.', 'err'); return false }
  },
  /* 피드백 */
  /** 오리지널 심사 (운영진): 승인 · 반려(사유) */
  async ogReview(w: Work, ok: boolean, why = '') { if (!S.isAdmin) { toast('운영진만 심사할 수 있어요.', 'err'); return false } try { await B!.update('works', w.id, { ogSt: ok ? 'ok' : 'no', ogWhy: ok ? '' : String(why).slice(0, 200), ogBy: S.uid, ogAt: now() }); toast(ok ? w.title + ' · 오리지널로 승인했어요' : '반려했어요 · 만든 사람에게 사유가 보여요', 'ok'); return true } catch { toast('저장하지 못했어요.', 'err'); return false } },
  async fbDone(x: Comment, done: boolean) { try { await B!.update('workcm', x.id, { st: done ? 'done' : 'open' }); toast(done ? '반영 완료로 표시했어요' : '다시 열었어요', 'ok') } catch { toast('바꾸지 못했어요.', 'err') } },
  async reply(x: Comment, t: string) { t = String(t || '').trim().slice(0, 300); if (!t) return false; await B!.add('workcm', { w: x.w, uid: S.uid, t, at: now(), re: x.id }); toast('답글을 남겼어요', 'ok'); return true },
  /* 소식 (사진 · 글) */
  async newsPost(sid: string, o: { ti: string; t: string; img?: string | null; iw?: number; ih?: number; lk?: string | null }) {
    const ti = String(o.ti || '').trim().slice(0, 60), t = String(o.t || '').trim().slice(0, 1200)
    if (!ti && !t && !o.img) { toast('제목이나 내용을 적어 주세요.', 'err'); return false }
    try { const img = o.img ? (o.img.startsWith('data:') ? await putImg(o.img) : o.img) : null; await B!.add('workcm', { w: 'news:' + sid, uid: S.uid, ti, t: t || ti, img, iw: o.iw || null, ih: o.ih || null, lk: o.lk || null, at: now(), ups: {} }); toast('소식을 올렸어요 · STORE에 바로 나와요', 'ok'); return true }
    catch { toast('올리지 못했어요. 사진이 너무 크면 줄여서 다시 해 주세요.', 'err'); return false }
  },
  /* 팀 채팅 · 아이디어 */
  async say(sid: string, o: { t?: string; img?: string | null; iw?: number; ih?: number; idea?: boolean; re?: string | null }) {
    const t = String(o.t || '').trim().slice(0, 600); if (!t && !o.img) return false
    try { const img = o.img ? await putImg(o.img) : null; await B!.add('workcm', { w: 'team:' + sid, uid: S.uid, t: t || '[사진]', img, iw: o.iw || null, ih: o.ih || null, idea: !!o.idea, ...(o.re ? { rq: o.re } : {}), at: now(), ups: {} }); return true }
    catch { toast('보내지 못했어요.', 'err'); return false }
  },
  /** 아이디어 → 로드맵 계획으로 */
  async ideaToRoad(sid: string, x: Comment) { const id = await space.rdSave(sid, { t: x.t.slice(0, 60), d: '팀 채팅 아이디어에서 왔어요', st: 'plan', p: 0, pub: false, from: x.id }, true); if (id) toast('로드맵 계획으로 올렸어요 (비공개)', 'ok'); return id },
}
