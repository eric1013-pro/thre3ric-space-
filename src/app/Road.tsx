// 로드맵 카드 (THRE3RIC SPACE에서 올린 개발 계획) · 기대돼요
import { type CSSProperties } from 'react'
import { CalendarDays, Heart } from 'lucide-react'
import { act, useStore } from '@/lib/store'
import { RD_ST, dueL, roadFans, type Road, type Studio } from '@/lib/core'
import { AppIcon, StudioLogo, cx } from './ui'
import { useNav } from './nav'

export function StatusTag({ st }: { st: string }) {
  const T = RD_ST[st] || RD_ST.plan
  return <span className="inline-flex h-6 items-center rounded-tag px-2 text-[12px] font-extrabold" style={{ color: T.c, background: T.c + '22', boxShadow: `inset 0 0 0 1px ${T.c}44` }}>{T.l}</span>
}

export function FanBtn({ S, x, className = '' }: { S: Studio; x: Road; className?: string }) {
  const uid = useStore(s => s.uid)
  const on = !!(x.fans || {})[uid || '']
  const n = roadFans(x)
  return (
    <button type="button" aria-pressed={on} onClick={e => { e.stopPropagation(); act.fan(S, x.id); if (!on) navigator.vibrate?.([6, 18, 8]) }}
      className={cx('press inline-flex h-8 items-center gap-1.5 rounded-ctl px-3 text-[13px] font-bold transition-colors', on ? 'bg-ice text-deep' : 'bg-white/[0.08] text-ice', className)}>
      <Heart size={14} className={on ? 'fill-deep' : ''} />{x.st === 'done' ? '좋아요' : '기대돼요'}{n > 0 && <b className="font-black">{n}</b>}
    </button>
  )
}

export function RoadCard({ S, x, i = 0, showStudio = false, compact = false }: { S: Studio; x: Road; i?: number; showStudio?: boolean; compact?: boolean }) {
  const works = useStore(s => s.works)
  const nav = useNav()
  const W = x.w ? works.find(w => w.id === x.w) : undefined
  const T = RD_ST[x.st] || RD_ST.plan
  const p = x.st === 'done' ? 100 : +(x.p || 0)
  return (
    <div className={cx('rise relative overflow-hidden rounded-card bg-deep/80 p-4 ring-1 ring-ice/[0.08]', compact ? 'w-[260px] shrink-0 snap-start' : '')} style={{ '--d': Math.min(i, 10) * 45 + 'ms' } as CSSProperties}>
      <span aria-hidden className="absolute -right-10 -top-12 size-32 rounded-full opacity-25" style={{ background: T.c }} />
      {showStudio && <button type="button" onClick={() => nav.openDev(S, { road: true })} className="press relative mb-2.5 flex items-center gap-2 text-[12.5px] font-bold text-mist"><StudioLogo S={S} size={22} />{S.name}</button>}
      <div className="relative flex items-center gap-2"><StatusTag st={x.st} /><span className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-mist"><CalendarDays size={13} />{dueL(x.due)}</span></div>
      <b className={cx('relative mt-2 block font-extrabold leading-snug text-white', compact ? 'line-clamp-2 min-h-[2.6em] text-[16px]' : 'text-[17px]')}>{x.t}</b>
      {x.d && !compact && <p className="relative mt-1.5 whitespace-pre-wrap text-[14px] leading-relaxed text-mist">{x.d}</p>}
      <div className="relative mt-3 flex items-center gap-2.5">
        <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10"><span className="bar block h-full rounded-full" style={{ width: p + '%', background: T.c }} /></span>
        <span className="w-9 text-right text-[12px] font-bold text-mist">{p}%</span>
      </div>
      <div className="relative mt-3 flex items-center justify-between gap-2">
        {W && !compact ? <button type="button" onClick={() => nav.openApp(W)} className="press flex min-w-0 items-center gap-2 rounded-ctl bg-white/[0.06] py-1 pl-1 pr-3 text-[13px] font-bold text-white"><AppIcon w={W} size={24} /><span className="truncate">{W.title}</span></button> : <span />}
        <FanBtn S={S} x={x} />
      </div>
    </div>
  )
}
