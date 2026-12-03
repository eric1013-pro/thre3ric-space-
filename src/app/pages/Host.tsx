// 발표 진행: 내가 넘기는 장을 크루가 스토어에서 실시간으로 따라 봐요 (라이브) · 반응 수가 바로 올라와요
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight, Radio, Square, CalendarDays, X } from 'lucide-react'
import { GlassButton } from '@/components/liquid-glass'
import { space, useStore } from '@/lib/store'
import { RD_ST, dueL, liveOn, roadFans, roadProg, roadPub, type Studio } from '@/lib/core'
import { AppIcon, StudioLogo, cx } from '../ui'
import { usePageBack } from '../Shell'

const RX: [string, string][] = [['clap', '👏'], ['fire', '🔥'], ['idea', '💡'], ['love', '💙']]
const IB = '!w-12 !px-0 rounded-btn bg-navy !text-ice'

export default function Host({ S: S0 }: { S: Studio }) {
  const studios = useStore(s => s.studios), works = useStore(s => s.works)
  const back = usePageBack()
  const S = studios.find(x => x.id === S0.id) || S0
  const L = roadPub(S), N = L.length + 2
  const live = liveOn(S)
  const [i, setI] = useState(() => live ? Math.min(N - 1, +(S.live!.i || 0)) : 0)
  const [fx, setFx] = useState<{ id: number; e: string; x: number }[]>([])
  const rx0 = useRef<Record<string, number> | null>(null), tx = useRef<{ x: number; y: number } | null>(null)
  const go = (k: number) => { const n = Math.max(0, Math.min(N - 1, k)); if (n === i) return; setI(n); navigator.vibrate?.(6); if (live) space.liveGo(S.id, n) }
  useEffect(() => { const rx = live ? (S.live!.rx || {}) : {}; const prev = rx0.current; rx0.current = rx; if (!prev) return; RX.forEach(([k, e]) => { const d = (+rx[k] || 0) - (+prev[k] || 0); for (let n = 0; n < Math.min(d, 6); n++) setTimeout(() => pop(e), n * 90) }) }, [live && JSON.stringify(S.live!.rx || {})])
  const pop = (e: string) => { const id = Math.random(); setFx(f => [...f.slice(-14), { id, e, x: 8 + Math.random() * 84 }]); setTimeout(() => setFx(f => f.filter(y => y.id !== id)), 1900) }
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'ArrowRight') go(i + 1); if (e.key === 'ArrowLeft') go(i - 1) }; document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k) })
  const x = i > 0 && i < N - 1 ? L[i - 1] : null
  const W = x && x.w ? works.find(w => w.id === x.w) : undefined
  const C = S.col || ['#EC4899', '#1F2937']
  const rx = (live && S.live!.rx) || {}
  let slide: ReactNode
  if (i === 0) slide = <div className="flex flex-col items-center text-center"><StudioLogo S={S} size={84} /><p className="mt-4 text-[13px] font-bold tracking-[0.14em] text-[#F9A8D4]">{S.name}</p><h2 className="mt-1 text-[34px] font-black tracking-[-0.03em] text-white">개발 로드맵</h2><p className="mt-2 text-[14px] text-white/75">계획 {L.length}개 · 완료 {L.filter(y => y.st === 'done').length}개</p><div className="mt-5 h-2.5 w-full overflow-hidden rounded-tag bg-black/30"><span className="bar block h-full rounded-tag" style={{ width: roadProg(L) + '%', background: 'linear-gradient(90deg,#EC4899,#22D3EE)' }} /></div><p className="mt-2 text-[12.5px] text-mist">전체 진행률 {roadProg(L)}%</p></div>
  else if (x) slide = <div className="flex flex-col"><div className="flex items-center gap-2"><span className="inline-flex h-6 items-center rounded-tag px-2 text-[12px] font-extrabold" style={{ color: RD_ST[x.st].c, background: RD_ST[x.st].c + '22' }}>{RD_ST[x.st].l}</span><span className="flex items-center gap-1 text-[13px] text-mist"><CalendarDays size={13} />{dueL(x.due)}</span><span className="ml-auto text-[12px] font-bold text-mist/70">{i} / {L.length}</span></div><h2 className="mt-4 text-[27px] font-black leading-tight tracking-[-0.02em] text-white">{x.t}</h2>{x.d && <p className="mt-3 whitespace-pre-wrap text-[15.5px] leading-[1.7] text-white/80">{x.d}</p>}<div className="mt-5 h-2.5 overflow-hidden rounded-tag bg-black/30"><span className="bar block h-full rounded-tag" style={{ width: (x.st === 'done' ? 100 : +(x.p || 0)) + '%', background: RD_ST[x.st].c }} /></div><p className="mt-3 text-[13px] text-mist">{x.st === 'done' ? '완료했어요' : '진행률 ' + (+(x.p || 0)) + '%'} · 기대하는 크루 {roadFans(x)}명</p>{W && <div className="mt-4 flex items-center gap-3 rounded-btn bg-black/25 p-3"><AppIcon w={W} size={40} /><b className="text-[15px] text-white">{W.title}</b></div>}</div>
  else slide = <div className="flex flex-col items-center text-center"><h2 className="text-[30px] font-black tracking-[-0.02em] text-white">함께 만들어 가요</h2><p className="mt-2 text-[14.5px] leading-relaxed text-white/75">THRE3RIC STORE에서 {S.name}을(를) 팔로우하면<br />새 계획과 완료 소식을 받아요.</p></div>
  return (
    <div className="fixed inset-0 flex flex-col overflow-hidden" style={{ background: '#121212' }}
      onTouchStart={e => { tx.current = { x: e.touches[0].clientX, y: e.touches[0].clientY } }} onTouchEnd={e => { const t = tx.current; tx.current = null; if (!t || t.x < 30) return; const dx = e.changedTouches[0].clientX - t.x, dy = e.changedTouches[0].clientY - t.y; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) go(i + (dx < 0 ? 1 : -1)) }}>
      <span aria-hidden className="pres-blob absolute -left-28 -top-24 size-[380px] rounded-full opacity-70" style={{ background: C[0] }} />
      <span aria-hidden className="pres-blob2 absolute -right-20 bottom-28 h-28 w-[340px] rounded-full bg-[#22D3EE]/35" />
      <header className="relative z-10 flex items-center gap-3 px-4 pt-[calc(var(--sat)+10px)]">
        <GlassButton material="tinted" size="md" aria-label="닫기" className="!w-10 !px-0 rounded-btn bg-navy !text-ice" icon={<X />} iconPosition="start" onClick={back} pull={false}>{''}</GlassButton>
        <span className="min-w-0 flex-1"><b className="block truncate text-[16px] font-extrabold text-white">{S.name} 발표</b><span className="text-[12px] text-white/70">{live ? '라이브 · 크루가 같은 장을 봐요' : '연습 모드 · 라이브를 켜면 크루가 따라 봐요'}</span></span>
        {live ? <button type="button" onClick={() => { space.liveEnd(S.id); navigator.vibrate?.(10) }} className="press live-on flex h-9 items-center gap-1.5 rounded-ctl bg-[#FF3B5C] px-3 text-[12.5px] font-black text-white"><Square size={11} className="fill-white" />라이브 끝내기</button>
          : <button type="button" onClick={async () => { await space.liveStart(S.id); space.liveGo(S.id, i); navigator.vibrate?.([8, 30, 12]) }} className="press flex h-9 items-center gap-1.5 rounded-ctl bg-pink px-3 text-[12.5px] font-black text-white"><Radio size={14} />라이브 시작</button>}
      </header>
      <div className="relative z-10 grid flex-1 place-items-center px-5">
        <div key={i} className="slide-in w-full max-w-[560px] rounded-hero bg-[#1F2937]/70 p-7 ring-1 ring-white/10 backdrop-blur-xl">{slide}</div>
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-0 z-20 overflow-hidden">{fx.map(f => <span key={f.id} className="rx-fly absolute bottom-40 text-[30px]" style={{ left: f.x + '%' }}>{f.e}</span>)}</div>
      <footer className="relative z-10 flex flex-col items-center gap-3 px-4 pb-[calc(var(--sab)+14px)]">
        {live && <div className="flex gap-2">{RX.map(([k, e]) => <span key={k} className="flex h-9 items-center gap-1 rounded-ctl bg-black/35 px-3 text-[14px] font-bold text-white ring-1 ring-white/10">{e}<b className="tabular-nums">{+rx[k] || 0}</b></span>)}</div>}
        <div className="flex gap-1.5">{Array.from({ length: N }).map((_, k) => <button key={k} type="button" aria-label={k + 1 + '장'} onClick={() => go(k)} className="h-[7px] rounded-[3px] transition-all duration-500" style={{ width: k === i ? 22 : 7, background: k === i ? '#EC4899' : k < i ? 'rgba(236,72,153,.5)' : 'rgba(241,245,249,.22)' }} />)}</div>
        <div className="flex items-center gap-4 text-[13px] font-bold text-white/80">
          <GlassButton material="tinted" size="lg" aria-label="이전" className={IB} disabled={i === 0} icon={<ChevronLeft />} iconPosition="start" onClick={() => go(i - 1)} pull={false}>{''}</GlassButton>
          <span className="w-12 text-center tabular-nums">{i + 1} / {N}</span>
          <GlassButton material="tinted" size="lg" aria-label="다음" className={cx(IB, '!bg-pink !text-white')} disabled={i === N - 1} icon={<ChevronRight />} iconPosition="start" onClick={() => go(i + 1)} pull={false}>{''}</GlassButton>
        </div>
      </footer>
    </div>
  )
}
