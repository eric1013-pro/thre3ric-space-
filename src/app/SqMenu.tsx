// 스쿼클 메뉴: 유리 버튼(14px 곡률)에서 메뉴가 "자라 나와요".
// 버튼 자리에서 시작해 아래 · 안쪽으로만 펼쳐지니, 화면 맨 위에 있어도 잘리지 않아요.
// (키트의 드롭다운 트리거는 알약 모양으로 고정이라, 모양을 맞추려고 펼침만 따로 만들었어요)
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { GlassButton } from '@/components/liquid-glass'
import { cx } from './ui'

const Close = createContext<() => void>(() => {})

export function SqMenu({ label, icon, children, width = 236, align = 'end' }: { label: string; icon: ReactNode; children: ReactNode; width?: number; align?: 'start' | 'end' }) {
  const [open, setOpen] = useState(false)
  const [shut, setShut] = useState(false)
  const btn = useRef<HTMLSpanElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState<{ top: number; left: number; bw: number; bh: number } | null>(null)
  const close = () => { if (!open || shut) return; setShut(true); setTimeout(() => { setOpen(false); setShut(false); (btn.current?.querySelector('button') as HTMLButtonElement | null)?.focus() }, 230) }
  const show = () => {
    const b = btn.current?.getBoundingClientRect(); if (!b) return
    const vw = window.innerWidth
    const left = align === 'end' ? Math.max(10, Math.min(vw - width - 10, b.right - width)) : Math.max(10, Math.min(vw - width - 10, b.left))
    setAt({ top: b.top, left, bw: b.width, bh: b.height }); setOpen(true); navigator.vibrate?.(6)
  }
  useLayoutEffect(() => { if (open && panel.current) (panel.current.querySelector('[role=menuitem]') as HTMLElement | null)?.focus({ preventScroll: true }) }, [open])
  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); close() }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault(); const L = [...(panel.current?.querySelectorAll<HTMLElement>('[role=menuitem]') || [])]; const i = L.indexOf(document.activeElement as HTMLElement)
        L[(i + (e.key === 'ArrowDown' ? 1 : -1) + L.length) % L.length]?.focus()
      }
    }
    const sc = () => close()
    document.addEventListener('keydown', k); window.addEventListener('resize', sc)
    return () => { document.removeEventListener('keydown', k); window.removeEventListener('resize', sc) }
  })
  // 버튼이 메뉴 안 어디쯤인지: 거기서부터 자라나요
  const ox = at ? (align === 'end' ? width - at.bw : 0) : 0
  return (
    <>
      <span ref={btn} className="inline-flex">
        <GlassButton material="tinted" size="md" aria-label={label} aria-haspopup="menu" aria-expanded={open} className={cx('!w-10 !px-0 rounded-btn bg-navy !text-ice transition-opacity duration-150', open && !shut && 'opacity-0')} icon={icon} iconPosition="start" onClick={() => open ? close() : show()} pull={false}>{''}</GlassButton>
      </span>
      {open && at && createPortal(
        <div className="fixed inset-0 z-[95]" onPointerDown={e => { if (e.target === e.currentTarget) close() }}>
          <div ref={panel} role="menu" aria-label={label}
            className={cx('sqm absolute overflow-hidden rounded-card p-1.5 text-white shadow-[0_24px_60px_-16px_rgba(0,0,0,.75)] ring-1 ring-ice/15 backdrop-blur-2xl backdrop-saturate-150', shut && 'out')}
            style={{ top: at.top, left: at.left, width, ['--ox' as string]: ox + 'px', ['--bw' as string]: at.bw + 'px', ['--bh' as string]: at.bh + 'px' }}>
            <Close.Provider value={close}>{children}</Close.Provider>
          </div>
        </div>, document.body)}
    </>
  )
}

export function SqItem({ children, onSelect, danger, i = 0 }: { children: ReactNode; onSelect?: () => void; danger?: boolean; i?: number }) {
  const close = useContext(Close)
  return (
    <button type="button" role="menuitem" tabIndex={-1} style={{ ['--i' as string]: i }}
      onClick={() => { navigator.vibrate?.(5); close(); if (onSelect) setTimeout(onSelect, 120) }}
      className={cx('sqm-i flex h-11 w-full items-center gap-2.5 rounded-btn px-3 text-left text-[14.5px] font-semibold outline-none transition-colors hover:bg-white/10 focus-visible:bg-white/12 active:bg-white/15 [&_svg]:size-[17px] [&_svg]:shrink-0 [&_svg]:opacity-90', danger ? 'text-[#FF9BAA]' : 'text-white')}>
      {children}
    </button>
  )
}
export const SqSep = () => <i aria-hidden className="sqm-i mx-3 my-1 block h-px bg-white/10" />
export function SqHead({ children }: { children: ReactNode }) { return <div className="sqm-i px-3 pb-1.5 pt-2">{children}</div> }
