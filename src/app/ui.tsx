// 공용 화면 조각 (아이콘 · 줄 · 머리글 · 별)
import { type CSSProperties, type ReactNode } from 'react'
import { ChevronRight, Star } from 'lucide-react'
import { GLY } from '@/lib/sandbox'
import { avg, nStars, price, owns, fnum, type Studio, type Work } from '@/lib/core'
import { useStore } from '@/lib/store'

export const cx = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(' ')

/** 작품 표지 글리프: DKO와 같은 그림 (모르는 이모지는 그대로) */
export function Gly({ e, className = '' }: { e?: string; className?: string }) {
  const g = e && (GLY as Record<string, string>)[e]
  if (!g) return <span className={className} style={{ fontSize: '1em', lineHeight: 1 }}>{e || '🎮'}</span>
  return <svg className={className} viewBox="0 0 48 48" aria-hidden="true" width="1em" height="1em" dangerouslySetInnerHTML={{ __html: g }} />
}

/** 앱 아이콘: 표지 색 두 개를 평평한 면으로 (유리가 굴절할 때도 또렷하게 보여요) */
export function AppIcon({ w, size = 60, className = '' }: { w?: Work; size?: number; className?: string }) {
  const C = (w && w.cover && w.cover.c) || ['#334155', '#1F2937']
  const r = Math.round(size * 0.235)
  return (
    <span className={cx('relative inline-grid shrink-0 place-items-center overflow-hidden', className)} style={{ width: size, height: size, borderRadius: r, background: C[1], boxShadow: 'inset 0 0 0 1px rgba(241,245,249,.14)' }}>
      <span className="absolute" style={{ left: '-30%', top: '-55%', width: '120%', height: '110%', borderRadius: '50%', background: C[0], opacity: 0.9 }} />
      {w && w.cover && w.cover.img
        ? <img src={w.cover.img} alt="" draggable={false} className="relative size-full object-cover" />
        : <span className="relative grid place-items-center text-white" style={{ fontSize: size * 0.5, filter: 'drop-shadow(0 2px 6px rgba(18,18,18,.35))' }}><Gly e={w && w.cover && w.cover.e} /></span>}
    </span>
  )
}

export function StudioLogo({ S, size = 44 }: { S?: Studio; size?: number }) {
  const C = (S && S.col) || ['#94A3B8', '#1F2937']
  return (
    <span className="relative inline-grid shrink-0 place-items-center overflow-hidden text-white" style={{ width: size, height: size, borderRadius: Math.round(size * 0.3), background: C[1], fontSize: size * 0.5, boxShadow: 'inset 0 0 0 1px rgba(241,245,249,.16)' }}>
      <span className="absolute inset-x-0 top-0 h-1/2" style={{ background: C[0], opacity: 0.55 }} />
      {S && S.logo ? <img src={S.logo} alt="" className="relative size-full object-cover" /> : <span className="relative"><Gly e={(S && S.emoji) || '🎮'} /></span>}
    </span>
  )
}

export function Stars({ v, size = 12, className = '' }: { v: number; size?: number; className?: string }) {
  return (
    <span className={cx('inline-flex items-center gap-[1px]', className)} aria-label={'별점 ' + v.toFixed(1)}>
      {[1, 2, 3, 4, 5].map(i => <Star key={i} size={size} strokeWidth={2} className={i <= Math.round(v) ? 'fill-ice text-ice' : 'text-mist/40'} />)}
    </span>
  )
}

export function SectionHead({ t, sub, onMore, className = '' }: { t: ReactNode; sub?: ReactNode; onMore?: () => void; className?: string }) {
  return (
    <div className={cx('mb-3 flex items-end justify-between gap-3 px-5', className)}>
      <div className="min-w-0">
        <h2 className="text-[22px] font-extrabold tracking-[-0.02em] text-white">{t}</h2>
        {sub && <p className="mt-0.5 text-[13px] text-mist">{sub}</p>}
      </div>
      {onMore && <button type="button" onClick={onMore} className="press flex shrink-0 items-center text-[15px] font-semibold text-ice">모두 보기<ChevronRight size={16} /></button>}
    </div>
  )
}

/** [받기] [열기] [300 D-ot] 버튼: 목록 안에서는 유리 대신 가벼운 알약 (화면에 유리가 너무 많으면 느려져요) */
export function GetPill({ w, onRun, className = '' }: { w: Work; onRun: (w: Work) => void; className?: string }) {
  const me = useStore(s => s.me), uid = useStore(s => s.uid), isAdmin = useStore(s => s.isAdmin), studios = useStore(s => s.studios)
  const S = studios.find(x => x.id === w.studio)
  const own = owns(me, uid, isAdmin, w, S)
  const p = price(w)
  return (
    <button type="button" onClick={e => { e.stopPropagation(); onRun(w) }} className={cx('press h-[30px] shrink-0 rounded-ctl px-4 text-[14px] font-extrabold', own ? 'bg-ice/15 text-ice' : 'bg-ice text-deep', className)}>
      {own ? '열기' : p + ' D-ot'}
    </button>
  )
}

export function AppRow({ w, onOpen, onRun, rank, sub, i = 0 }: { w: Work; onOpen: (w: Work) => void; onRun: (w: Work) => void; rank?: number; sub?: string; i?: number }) {
  const studios = useStore(s => s.studios)
  const S = studios.find(x => x.id === w.studio)
  const n = nStars(w)
  return (
    <div className="rise flex items-center gap-3 px-5" style={{ '--d': Math.min(i, 10) * 35 + 'ms' } as CSSProperties}>
      <button type="button" onClick={() => onOpen(w)} className="press flex min-w-0 flex-1 items-center gap-3 py-2.5 text-left">
        {rank != null && <span className="w-5 shrink-0 text-center text-[17px] font-extrabold text-mist">{rank}</span>}
        <AppIcon w={w} size={58} />
        <span className="min-w-0 flex-1 border-b border-white/[0.07] pb-2.5 pt-0.5">
          <b className="block truncate text-[16px] font-bold text-white">{w.title}</b>
          <span className="block truncate text-[13px] text-mist">{sub || (w.desc || '').split('\n')[0]}</span>
          <span className="mt-0.5 flex items-center gap-1.5 text-[12px] text-mist/80">
            <span className="truncate">{S ? S.name : '스튜디오'}</span>
            {n > 0 && <><span className="opacity-50">·</span><Star size={10} className="fill-mist text-mist" />{avg(w).toFixed(1)}</>}
            {(w.plays || 0) > 0 && <><span className="opacity-50">·</span>{fnum(w.plays || 0)}회</>}
          </span>
        </span>
      </button>
      <GetPill w={w} onRun={onRun} />
    </div>
  )
}

export function Empty({ icon, t, sub, children }: { icon?: ReactNode; t: string; sub?: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-8 py-14 text-center">
      {icon && <div className="mb-4 grid size-16 place-items-center rounded-card bg-deep text-ice">{icon}</div>}
      <b className="text-[17px] font-bold text-white">{t}</b>
      {sub && <p className="mt-1.5 text-[14px] leading-relaxed text-mist">{sub}</p>}
      {children}
    </div>
  )
}

/** D-ot 동전 (DKO 무료 재화) */
export function Dot({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="7" fill="#F1F5F9" />
      <rect x="4.5" y="4.5" width="15" height="15" rx="5" fill="#94A3B8" />
      <path d="M9 8h3.2a4 4 0 0 1 0 8H9z" fill="#F1F5F9" /><rect x="15.4" y="14.2" width="2.4" height="2.4" rx=".8" fill="#1F2937" />
    </svg>
  )
}

/** 머리 · 버튼 줄의 아이콘 버튼: 짙은 남색 유리(색칠한 유리라 뒤 그림에 따라 일그러지지 않아요) */
export const ICON_BTN = '!w-10 !px-0 rounded-btn bg-navy !text-ice'
/** 눈에 띄어야 하는 작은 버튼(DKO로 돌아가기 · 정렬): 사진 3 같은 선명한 파랑 */
export const AZURE = 'bg-azure !text-white'
/** GlassSelect를 파란 알약으로: 유리 바로 뒤에 파란 판을 깔면 유리가 그 색을 머금어요 */
export const SELECT_AZURE = '!gap-0 [&>:first-child]:hidden'
export function BlueBack({ children }: { children: ReactNode }) {
  return <span className="relative inline-flex"><span aria-hidden className="absolute inset-x-0 bottom-0 h-12 rounded-full bg-azure shadow-[0_8px_20px_-8px_rgba(236,72,153,.9)]" />{children}</span>
}

/** 유리 창을 닫을 때: 열릴 때처럼 천천히 가라앉고(살짝 작아지며 흐려짐) 그다음에 닫혀요.
 *  GlassDialogClose의 action에 넣으면 버튼은 눌린 채로 기다렸다가 창과 함께 사라져요. */
export function sinkDialog(ms = 320): Promise<void> {
  const L = [...document.querySelectorAll<HTMLElement>('[role=dialog],[role=alertdialog]')].filter(e => e.offsetParent !== null || getComputedStyle(e).position === 'fixed')
  const el = L[L.length - 1]
  if (!el || !el.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return Promise.resolve()
  const a = el.animate([{ scale: '1', opacity: 1, filter: 'blur(0)' }, { scale: '.9', opacity: 0, filter: 'blur(6px)' }], { duration: ms, easing: 'cubic-bezier(.45,0,.75,.25)', fill: 'forwards' })
  const bd = el.parentElement && [...el.parentElement.children].find(x => x !== el && /glass-dialog-dim/.test((x as HTMLElement).className)) as HTMLElement | undefined
  bd?.animate?.([{ opacity: 1 }, { opacity: 0 }], { duration: ms + 40, easing: 'ease-in', fill: 'forwards' })
  return a.finished.then(() => {}, () => {})
}
