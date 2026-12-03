// 앱 전체 상태 · 동작 (DKO와 같은 문서를 같은 방식으로 고쳐요)
import { useSyncExternalStore } from 'react'
import type { Backend } from './backend'
import { createFirebase, createDemo } from './backend'
import { price, type Comment, type Member, type Road, type Studio, type Work } from './core'
import { demoSeed, DEMO_ME } from './demo'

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
}
let S: State = { boot: 'loading', mode: null, uid: null, me: null, isAdmin: false, works: [], studios: [], cms: [], members: {}, toast: null, stReady: false }
const L = new Set<() => void>()
const set = (p: Partial<State>) => { S = { ...S, ...p }; L.forEach(f => f()) }
export const getState = () => S
export function useStore<T>(sel: (s: State) => T): T { return useSyncExternalStore(f => { L.add(f); return () => L.delete(f) }, () => sel(S)) }

let B: Backend | null = null
let offs: (() => void)[] = []
export const isDemo = () => /[?&]demo\b/.test(location.search) || location.hash.includes('demo')

export async function boot() {
  try { B = isDemo() ? createDemo(demoSeed, DEMO_ME) : await createFirebase() }
  catch { B = createDemo(demoSeed, DEMO_ME) }
  set({ mode: B.mode })
  const m = await B.restore()
  if (m) start(m); else set({ boot: 'out' })
}
function start(m: Member) {
  offs.forEach(f => f()); offs = []
  set({ boot: 'in', uid: m.id, me: m, isAdmin: m.auth === 'admin' })
  offs.push(B!.sub('works', r => set({ works: r })))
  offs.push(B!.sub('studios', r => set({ studios: r, stReady: true })))
  offs.push(B!.sub('workcm', r => set({ cms: r })))
  offs.push(B!.sub('members', r => { const o: Record<string, Member> = {}; r.forEach(x => (o[x.id] = x)); set({ members: o }) }))
  offs.push(B!.subDoc('members', m.id, x => x && set({ me: x })))
}
export async function login(id: string, pw: string) { const m = await B!.login(id, pw); start(m) }
export async function logout() { offs.forEach(f => f()); offs = []; await B!.logout(); set({ boot: 'out', uid: null, me: null, works: [], studios: [], cms: [] }) }

let tid = 0
export const toast = (t: string, kind?: 'ok' | 'err' | 'gold') => { const id = ++tid; set({ toast: { id, t, kind } }); setTimeout(() => { if (S.toast && S.toast.id === id) set({ toast: null }) }, 2600) }
const now = () => Date.now()
const meMut = async (fn: (m: Member) => Partial<Member> | null) => { const m = S.me; if (!m) return false; const p = fn(m); if (!p) return false; set({ me: { ...m, ...p } }); try { await B!.update('members', m.id, p); return true } catch { toast('저장하지 못했어요. 연결을 확인해 주세요.', 'err'); return false } }

/* ── 작품 ── */
export const act = {
  async like(w: Work) { const L = { ...(w.likes || {}) }; if (L[S.uid!]) delete L[S.uid!]; else L[S.uid!] = now(); await B!.update('works', w.id, { likes: L }).catch(() => toast('반영하지 못했어요.', 'err')) },
  async star(w: Work, n: number) { await B!.update('works', w.id, { stars: { ...(w.stars || {}), [S.uid!]: n } }).catch(() => {}); },
  async play(w: Work) { const k = 'dko-st-p-' + w.id; try { if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, '1') } catch { } await B!.inc('works', w.id, 'plays', 1).catch(() => {}) },
  async code(id: string): Promise<string> { try { const d = await B!.get('workcode', id); if (!d) return ''; const n = +d.n || 1; if (n <= 1) return d.code || ''; const P = await Promise.all(Array.from({ length: n - 1 }, (_, i) => B!.get('workcode', id + '_p' + (i + 1)).catch(() => null))); return (d.code || '') + P.map(x => (x && x.code) || '').join('') } catch { return '' } },
  async comment(w: Work, t: string, x: { re?: string; fb?: string } = {}) { t = String(t || '').trim().slice(0, 300); if (!t) return false; await B!.add('workcm', { w: w.id, uid: S.uid, t, at: now(), ...(x.re ? { re: x.re } : {}), ...(x.fb ? { fb: x.fb, st: 'open', ups: {} } : {}) }); return true },
  async editComment(id: string, t: string) { t = String(t || '').trim().slice(0, 300); if (!t) return false; await B!.update('workcm', id, { t, ed: now() }); return true },
  /** DKO 밖에서 열었을 때: DKO 메인 채팅에 공유 카드를 직접 보내요 (DKO와 같은 모양) */
  async shareChat(it: { k: string; lab: string; t: string; s?: string; link: any }, note: string, room = 'all') {
    const m = S.me || {} as any; const n = String(note || '').trim().slice(0, 200)
    try { await B!.add('messages', { uid: S.uid, nick: m.nick || '크루', pos: m.pos || null, tier: m.tier || null, div: m.div || 3, admin: false, room, text: (n ? n + ' · ' : '') + '[' + (it.lab || '공유') + '] ' + (it.t || ''), shr: { k: it.k, lab: it.lab, t: String(it.t || '').slice(0, 60), s: String(it.s || '').slice(0, 90), link: it.link || null }, ...(n ? { note: n } : {}), createdAt: Date.now() }); return true } catch { toast('보내지 못했어요. 잠시 뒤 다시 해 주세요.', 'err'); return false }
  },
  async uncomment(id: string) { await B!.remove('workcm', id).catch(() => toast('지우지 못했어요.', 'err')) },
  async fbUp(x: Comment) { if (x.uid === S.uid) return; const U = { ...(x.ups || {}) }; if (U[S.uid!]) delete U[S.uid!]; else U[S.uid!] = 1; await B!.update('workcm', x.id, { ups: U }).catch(() => {}) },
  async toggleApp(id: string, on?: boolean) { let was = false; const ok = await meMut(m => { const L = Array.isArray(m.stApps) ? m.stApps : []; was = L.includes(id); const want = on == null ? !was : on; if (want === was) return null; return { stApps: want ? [id, ...L].slice(0, 24) : L.filter(x => x !== id) } }); if (ok && on == null) toast(was ? '내 앱에서 뺐어요' : '내 앱에 추가했어요 · DKO에서도 바로 열려요', 'ok'); return ok },
  async buy(w: Work) { const p = price(w); if (!p) return true; const ok = await meMut(m => { if ((m.owned || {})['app:' + w.id]) return null; if ((m.coins || 0) < p) return null; return { coins: (m.coins || 0) - p, owned: { ...(m.owned || {}), ['app:' + w.id]: true } } }); if (!ok) { toast('D-ot이 모자라요. DKO 상점에서 충전해 주세요.', 'err'); throw new Error('coins') } try { await B!.update('works', w.id, { sales: { ...(w.sales || {}), [S.uid!]: { at: now(), p } } }) } catch { } return true },
  /* ── 스튜디오 ── */
  async follow(s: Studio) { const f = { ...(s.followers || {}) }; const on = !!f[S.uid!]; if (on) delete f[S.uid!]; else f[S.uid!] = now(); await B!.update('studios', s.id, { followers: f }).catch(() => {}); toast(on ? '팔로우를 풀었어요' : s.name + '을(를) 팔로우해요 · 새 소식을 받아요', 'ok') },
  async fan(s: Studio, id: string) { const cur = S.studios.find(x => x.id === s.id) || s; const road = (cur.road || []).map((y: Road) => { if (y.id !== id) return y; const f = { ...(y.fans || {}) }; if (f[S.uid!]) delete f[S.uid!]; else f[S.uid!] = now(); return { ...y, fans: f } }); await B!.update('studios', s.id, { road }).catch(() => {}) },
  react(s: Studio, k: string) { const cur = S.studios.find(x => x.id === s.id) || s; if (!cur.live) return; const rx = { ...(cur.live.rx || {}) }; rx[k] = (+rx[k] || 0) + 1; B!.update('studios', s.id, { live: { ...cur.live, rx } }).catch(() => {}) },
}
export const studioOf = (w?: Work) => w ? S.studios.find(x => x.id === w.studio) : undefined

/* ───────── THRE3RIC SPACE: 만드는 쪽 (DKO 스튜디오 st99.js · 로드맵 v311.js와 같은 규칙 · 같은 문서) ───────── */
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
export type Draft = { studio: string; title: string; desc: string; cat: string; tags: string[]; kind: 'code' | 'link'; url: string; code?: string | null; cover: { e: string; c: [string, string]; img?: string | null }; price: number; remix: boolean; shots: string[]; note?: string }
export const RD_OK = ['plan', 'doing', 'test', 'done']
const rid = () => 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5)
const curS = (id: string) => S.studios.find(x => x.id === id)

export const space = {
  async studioSave(o: Partial<Studio>, id?: string) {
    const name = String(o.name || '').trim().slice(0, 24)
    if (name.length < 2) { toast('스튜디오 이름을 2자 이상 적어 주세요.', 'err'); return null }
    if (!id && S.studios.some(x => x.name.toLowerCase() === name.toLowerCase())) { toast('같은 이름의 스튜디오가 있어요.', 'err'); return null }
    const d = { name, emoji: o.emoji || '🎮', logo: o.logo || null, col: o.col || ['#EC4899', '#1F2937'], bio: String(o.bio || '').slice(0, 300), members: [...new Set([S.uid!, ...(o.members || [])])].slice(0, 12), site: String(o.site || '').slice(0, 200), at: now() }
    try {
      if (id) { await B!.update('studios', id, d); toast('스튜디오를 고쳤어요', 'ok'); return id }
      const nid = await B!.add('studios', { ...d, by: S.uid, followers: {}, createdAt: now(), verified: false }); toast('스튜디오를 열었어요!', 'ok'); return nid
    } catch { toast('저장하지 못했어요.', 'err'); return null }
  },
  async workSave(W: Draft, id?: string) {
    const title = String(W.title || '').trim().slice(0, 40)
    if (!title) { toast('작품 이름을 적어 주세요.', 'err'); return null }
    if (!W.studio) { toast('올릴 스튜디오를 골라 주세요.', 'err'); return null }
    let url = ''
    if (W.kind === 'link') { url = String(W.url || '').trim(); if (!/^https:\/\//i.test(url)) { toast('링크는 https:// 로 시작해야 해요.', 'err'); return null } }
    const code = W.kind === 'code' ? String(W.code || '') : ''
    if (W.kind === 'code' && W.code != null) { if (code.trim().length < 20) { toast('코드를 붙여 넣어 주세요.', 'err'); return null } if (bytesOf(code) > ST_MAX) { toast('코드가 너무 커요 (최대 15MB).', 'err'); return null } }
    const old = id ? S.works.find(x => x.id === id) : undefined
    const o: any = { studio: W.studio, title, desc: String(W.desc || '').slice(0, 2000), cat: W.cat || 'game', tags: (W.tags || []).slice(0, 6), kind: W.kind, url, cover: W.cover, remix: W.remix !== false, price: Math.max(0, Math.min(5000, Math.round(+W.price || 0))), shots: (W.shots || []).filter(x => typeof x === 'string' && x.startsWith('data:image/') && x.length < 260000).slice(0, 4), updatedAt: now() }
    if (W.kind === 'code' && W.code != null) o.size = bytesOf(code); else if (old) o.size = old.size || 0; else o.size = 0
    try {
      if (id && old) {
        const ver = (+(old.ver || 1)) + (W.note ? 1 : 0)
        await B!.update('works', id, { ...o, ver, notes: W.note ? [{ v: ver, t: String(W.note).slice(0, 200), at: now() }, ...(old.notes || [])].slice(0, 20) : (old.notes || []) })
        if (W.kind === 'code' && W.code != null) { const n = await putCode(id, old.by || S.uid!, code, old.parts || 1); await B!.update('works', id, { parts: n }).catch(() => {}) }
        toast(W.note ? 'v' + ver + '로 업데이트했어요' : '작품을 고쳤어요', 'ok'); return id
      }
      const nid = await B!.add('works', { ...o, by: S.uid, likes: {}, stars: {}, plays: 0, ver: 1, notes: [{ v: 1, t: W.note || '첫 공개', at: now() }], createdAt: now(), pick: false, from: null })
      if (W.kind === 'code') { const n = await putCode(nid, S.uid!, code, 0); await B!.update('works', nid, { parts: n }).catch(() => {}) }
      toast('작품을 올렸어요! 크루가 스토어에서 바로 열 수 있어요', 'ok'); return nid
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
  async rdSave(sid: string, x: Partial<Road>) {
    const St = curS(sid); if (!St) return null
    const t = String(x.t || '').trim().slice(0, 60); if (!t) { toast('계획 이름을 적어 주세요.', 'err'); return null }
    const L: Road[] = Array.isArray(St.road) ? St.road : []; const old = L.find(y => y.id === x.id); const n = now()
    const it: any = { id: x.id || rid(), t, d: String(x.d || '').slice(0, 600), st: RD_OK.includes(x.st as string) ? x.st : 'plan', due: x.due || '', p: Math.max(0, Math.min(100, Math.round(+(x.p || 0)))), w: x.w || null, pub: x.pub !== false, fans: (old && old.fans) || {}, at: (old && old.at) || n, up: n, by: (old && (old as any).by) || S.uid }
    if (it.st === 'done') { it.p = 100; it.doneAt = (old && old.doneAt) || n } else delete it.doneAt
    const road = old ? L.map(y => y.id === it.id ? it : y) : [...L, it]
    try { await B!.update('studios', sid, { road }) } catch { toast('저장하지 못했어요.', 'err'); return null }
    toast(old ? '로드맵을 고쳤어요' : '로드맵에 올렸어요', 'ok'); return it.id as string
  },
  async rdDel(sid: string, id: string) { const St = curS(sid); if (!St) return; await B!.update('studios', sid, { road: (St.road || []).filter((y: Road) => y.id !== id) }).catch(() => {}); toast('로드맵에서 지웠어요') },
  async rdMove(sid: string, id: string, dir: number) { const St = curS(sid); if (!St) return; const L = [...(St.road || [])]; const i = L.findIndex((y: Road) => y.id === id), j = i + dir; if (i < 0 || j < 0 || j >= L.length) return; [L[i], L[j]] = [L[j], L[i]]; await B!.update('studios', sid, { road: L }).catch(() => {}) },
  async liveStart(sid: string) { await B!.update('studios', sid, { live: { on: 1, by: S.uid, i: 0, at: now(), rx: {} } }).catch(() => toast('시작하지 못했어요.', 'err')) },
  liveGo(sid: string, i: number) { const St = curS(sid); if (!St || !St.live) return; B!.update('studios', sid, { live: { ...St.live, i, at: now() } }).catch(() => {}) },
  async liveEnd(sid: string) { await B!.update('studios', sid, { live: null }).catch(() => {}) },
  /* 피드백 */
  async fbDone(x: Comment, done: boolean) { await B!.update('workcm', x.id, { st: done ? 'done' : 'open' }).catch(() => {}); toast(done ? '반영 완료로 표시했어요' : '다시 열었어요', 'ok') },
  async reply(x: Comment, t: string) { t = String(t || '').trim().slice(0, 300); if (!t) return false; await B!.add('workcm', { w: x.w, uid: S.uid, t, at: now(), re: x.id }); toast('답글을 남겼어요', 'ok'); return true },
}
