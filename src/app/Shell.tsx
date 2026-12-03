// SPACE 뼈대: 아래 탭 바(유리 렌즈) · 쌓이는 페이지(작품 올리기 · 발표 진행) · 미리 실행
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { GlassLens } from '@/components/liquid-glass'
import { useStore } from '@/lib/store'
import { canEdit, type Work } from '@/lib/core'
import { NavCtx, type Nav, type Page, type Tab } from './nav'
import { TabIcon } from './TabIcons'
import { useEdgeSwipe } from './swipe'
import { dragDko, inDko, listenDko, toDko } from '@/lib/bridge'
import Home from './screens/Home'
import Works from './screens/Works'
import RoadTab from './screens/RoadTab'
import Feedback from './screens/Feedback'
import StudioTab from './screens/StudioTab'
import Onboard from './screens/Onboard'
import Editor from './pages/Editor'
import Host from './pages/Host'
import Player from './pages/Player'

const TABS: [Tab, string][] = [['home', '홈'], ['works', '작품'], ['road', '로드맵'], ['fb', '피드백'], ['studio', '스튜디오']]

function parseHash(): { sid?: string; page?: Page } {
  const m = location.hash.match(/#\/studio\/([\w-]+)(?:\/(new|work|road|live)(?:\/([\w-]+))?)?/)
  if (!m) return {}
  const page: Page | undefined = m[2] === 'new' ? { k: 'edit' } : m[2] === 'work' && m[3] ? { k: 'edit', id: m[3] } : m[2] === 'live' ? { k: 'host' } : undefined
  return { sid: m[1], page }
}

export default function Shell() {
  const studios = useStore(s => s.studios), uid = useStore(s => s.uid), isAdmin = useStore(s => s.isAdmin), ready = useStore(s => s.stReady)
  const mine = studios.filter(S => canEdit(uid, false, S) || (isAdmin && false))
  const first = useRef(parseHash())
  const [tab, setTabS] = useState<Tab>(() => (first.current.page && first.current.page.k === 'host') ? 'road' : ((sessionStorage.getItem('s3-tab') as Tab) || 'home'))
  const [sid, setSidS] = useState<string | null>(() => first.current.sid || localStorage.getItem('s3-sid'))
  const [stack, setStack] = useState<Page[]>(() => first.current.page ? [first.current.page] : [])
  const [play, setPlay] = useState<Work | null>(null)
  const scrollers = useRef<Record<string, HTMLElement | null>>({})
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => { listenDko() }, [])
  // 고른 스튜디오가 내 것이 아니면(지워졌거나 남의 것) 내 첫 스튜디오로
  const cur = mine.find(S => S.id === sid) || (isAdmin ? studios.find(S => S.id === sid) : undefined) || mine[0]
  useEffect(() => { if (cur && cur.id !== sid) setSidS(cur.id) }, [cur && cur.id])
  // 올리기 · 발표 화면에선 아래 탭 바를 내려요 (화면 아래 버튼을 가리지 않게)
  useEffect(() => { document.documentElement.classList.toggle('in-page', stack.length > 0) }, [stack.length])
  useEffect(() => { try { sessionStorage.setItem('s3-tab', tab); if (sid) localStorage.setItem('s3-sid', sid) } catch { } }, [tab, sid])
  useEffect(() => { const f = () => { const p = parseHash(); if (p.sid) setSidS(p.sid); if (p.page) setStack([p.page]) }; window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f) }, [])
  useEffect(() => {
    const top = stack[stack.length - 1]
    const h = !sid ? '' : '#/studio/' + sid + (top ? (top.k === 'edit' ? (top.id ? '/work/' + top.id : '/new') : '/live') : '')
    if (location.hash !== h) history.replaceState(null, '', location.pathname + location.search + h)
  }, [stack, sid])

  const nav: Nav = useMemo(() => ({
    tab, stack, sid: cur ? cur.id : null,
    setTab: t => { if (t === tab) { const el = scrollers.current[t]; el && el.scrollTo({ top: 0, behavior: 'smooth' }); setStack([]); return } setStack([]); setTabS(t) },
    setSid: id => { setSidS(id); setStack([]) },
    push: p => setStack(s => [...s, p]),
    pop: () => setStack(s => s.slice(0, -1)),
    edit: (id, step) => setStack(s => [...s, { k: 'edit', id, step }]),
    host: () => setStack(s => [...s, { k: 'host' }]),
    preview: w => setPlay(w),
  }), [tab, stack, cur && cur.id])

  // DKO 안에서 열었으면: 첫 화면에서 왼쪽 끝을 밀면 DKO로 돌아가요
  useEdgeSwipe(root, toDko, { enabled: ready && !!cur && inDko() && stack.length === 0 && !play, move: dragDko })
  if (!ready) return <div className="fixed inset-0 grid place-items-center bg-abyss"><span className="size-8 animate-spin rounded-ctl border-2 border-pink/30 border-t-pink" /></div>
  if (!cur) return <NavCtx.Provider value={nav}><Onboard /></NavCtx.Provider>
  return (
    <NavCtx.Provider value={nav}>
      <div ref={root} className="shell fixed inset-0 overflow-hidden bg-abyss">
        <span aria-hidden className="amb" />
        {TABS.map(([k]) => (
          <section key={k} ref={el => { scrollers.current[k] = el }} className={'tab-scroll absolute inset-0 overflow-y-auto overscroll-contain' + (k === tab ? ' on' : '')} hidden={k !== tab} aria-hidden={k !== tab}>
            {k === 'home' ? <Home S={cur} mine={mine} /> : k === 'works' ? <Works S={cur} /> : k === 'road' ? <RoadTab S={cur} /> : k === 'fb' ? <Feedback S={cur} /> : <StudioTab S={cur} />}
            <div className="h-[calc(var(--sab)+120px)]" />
          </section>
        ))}
        {stack.map((p, i) => (
          <PageFrame key={i + p.k + ((p as any).id || '')} depth={stack.length - 1 - i} onBack={nav.pop}>
            {p.k === 'edit' ? <Editor S={cur} id={p.id} step={p.step} /> : <Host S={cur} />}
          </PageFrame>
        ))}
        <TabBar tab={tab} setTab={nav.setTab} />
        {play && <Player w={play} onClose={() => setPlay(null)} />}
        <Toast />
      </div>
    </NavCtx.Provider>
  )
}

function PageFrame({ children, depth, onBack }: { children: ReactNode; depth: number; onBack: () => void }) {
  const R = useRef<HTMLDivElement>(null)
  const [leaving, setLeaving] = useState(false)
  const back = () => { if (leaving) return; setLeaving(true); setTimeout(onBack, 300) }
  useEdgeSwipe(R, onBack, { enabled: depth === 0, under: () => { const all = document.querySelectorAll<HTMLElement>('[data-page]'); return all.length > 1 ? all[all.length - 2] : document.querySelector<HTMLElement>('.tab-scroll.on') } })
  return (
    <div ref={R} data-page="" className={'page fixed inset-0 z-30 bg-abyss' + (leaving ? ' leave' : '') + (depth > 0 ? ' under' : '')}>
      <PageBack.Provider value={back}>{children}</PageBack.Provider>
    </div>
  )
}
export const PageBack = createContext<() => void>(() => {})
export const usePageBack = () => useContext(PageBack)

function TabBar({ tab, setTab }: { tab: Tab; setTab: (t: Tab) => void }) {
  return (
    <nav className="tabbar pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[calc(var(--sab)+8px)]">
      <div role="tablist" aria-label="THRE3RIC SPACE" data-glass-host="" className="pointer-events-auto relative isolate mx-auto flex max-w-[480px] rounded-hero bg-[#1F2937]/75 p-[5px] shadow-[0_18px_40px_-12px_rgba(0,0,0,.75)] ring-1 ring-white/10 backdrop-blur-2xl backdrop-saturate-150">
        <GlassLens value={tab} />
        {TABS.map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={k === tab} aria-label={l} onClick={() => setTab(k)}
            className={'relative flex h-[54px] flex-1 cursor-pointer flex-col items-center justify-center gap-[3px] rounded-[23px] outline-none transition-colors duration-200 [&_svg]:size-[23px] ' + (k === tab ? 'text-[#F9A8D4] [[data-glass-traveling]_&]:text-mist' : 'text-mist/80')}>
            {k === tab && <span data-glass-highlight="" className="absolute inset-0 rounded-[23px] bg-[#3B2A3E] [[data-glass-moving]_&]:opacity-0" />}
            <span className="relative z-20 flex"><TabIcon k={k} on={k === tab} /></span>
            <span className="relative z-20 text-[10.5px] font-bold tracking-[-0.01em]">{l}</span>
          </button>
        ))}
      </div>
    </nav>
  )
}

function Toast() {
  const t = useStore(s => s.toast)
  if (!t) return null
  return (
    <div key={t.id} role="status" className="toast fixed inset-x-0 top-[calc(var(--sat)+10px)] z-[90] flex justify-center px-6">
      <div className={'max-w-[440px] rounded-card px-4 py-3 text-center text-[14px] font-semibold shadow-[0_14px_40px_-10px_rgba(0,0,0,.7)] ring-1 backdrop-blur-2xl ' + (t.kind === 'err' ? 'bg-[#3a0f1c]/85 text-[#FFC2CC] ring-[#FF8FA3]/20' : 'bg-[#1F2937]/90 text-ice ring-[#EC4899]/25')}>{t.t}</div>
    </div>
  )
}
