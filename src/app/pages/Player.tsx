// 미리 실행: 스토어 실행기와 같은 상자(sandbox · 다른 출처) — 올리기 전 코드(_code)도 그대로 돌려 봐요
import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft, RotateCcw, ExternalLink, Maximize2, Minimize2 } from 'lucide-react'
import { GlassButton } from '@/components/liquid-glass'
import { act } from '@/lib/store'
import { stWrap, lsSave } from '@/lib/sandbox'
import type { Work } from '@/lib/core'
import { AppIcon, cx } from '../ui'

const isWeb = (u?: string) => !!u && /^https?:\/\//i.test(u)
const IB = '!w-10 !px-0 rounded-btn bg-navy !text-ice'

export default function Player({ w, onClose }: { w: Work & { _code?: string }; onClose: () => void }) {
  const draft = w._code != null
  const [code, setCode] = useState<string | null>(w.kind === 'code' ? (draft ? w._code! : null) : '')
  const [k, setK] = useState(0)
  const [ld, setLd] = useState(true)
  const [out, setOut] = useState(false)
  const [fs, setFs] = useState(false)
  const fr = useRef<HTMLIFrameElement>(null)
  useEffect(() => { if (w.kind === 'code' && !draft) act.code(w.id).then(x => setCode(x || '<p style="color:#fff;font:16px system-ui;padding:20px">코드를 불러오지 못했어요.</p>')); document.documentElement.classList.add('playing'); return () => document.documentElement.classList.remove('playing') }, [])
  useEffect(() => { const f = (e: MessageEvent) => { if (!fr.current || e.source !== fr.current.contentWindow || !e.data || !e.data.__dkoLs) return; lsSave(w.id || 'draft', e.data.d) }; window.addEventListener('message', f); return () => window.removeEventListener('message', f) }, [w.id])
  useEffect(() => { setLd(true); const t = setTimeout(() => setLd(false), 8000); return () => clearTimeout(t) }, [k, code])
  const doc = useMemo(() => (code == null || w.kind !== 'code') ? null : stWrap(code, w.id || 'draft'), [code, k])
  const close = () => { setOut(true); setTimeout(onClose, 380) }
  const web = w.kind !== 'code' && isWeb(w.url)
  return (
    <div className={cx('player fixed inset-0 z-[70] flex flex-col bg-abyss', out && 'out', fs && 'fs')} role="dialog" aria-label={w.title + ' 미리 실행'}>
      <header className="pl-head relative z-10 flex items-center gap-2.5 bg-abyss px-3 pb-2 pt-[calc(var(--sat)+8px)]">
        <GlassButton material="tinted" size="md" aria-label="닫기" className={IB} icon={<ChevronLeft />} iconPosition="start" onClick={close} pull={false}>{''}</GlassButton>
        <AppIcon w={w} size={34} />
        <span className="min-w-0 flex-1 leading-tight"><b className="block truncate text-[15px] font-extrabold text-white">{w.title || '이름 없는 작품'}</b><small className="block truncate text-[11.5px] font-semibold text-[#F9A8D4]">{draft ? '올리기 전 미리 실행' : '미리 실행'}{web ? ' · ' + new URL(w.url!).host : ''}</small></span>
        <GlassButton material="tinted" size="md" aria-label="처음부터 다시" className={IB} icon={<RotateCcw />} iconPosition="start" onClick={() => setK(x => x + 1)} pull={false}>{''}</GlassButton>
        <GlassButton material="tinted" size="md" aria-label="전체 화면" className={IB} icon={<Maximize2 />} iconPosition="start" onClick={() => setFs(true)} pull={false}>{''}</GlassButton>
        {web && <GlassButton material="tinted" size="md" aria-label="사이트로 가기" className={IB} icon={<ExternalLink />} iconPosition="start" onClick={() => window.open(w.url, '_blank', 'noopener')} pull={false}>{''}</GlassButton>}
      </header>
      <div className="pl-body relative flex-1 overflow-hidden">
        {w.kind === 'code'
          ? (doc != null && <iframe key={k} ref={fr} title={w.title} srcDoc={doc} onLoad={() => setLd(false)} sandbox="allow-scripts allow-pointer-lock allow-popups allow-forms" referrerPolicy="no-referrer" allow="fullscreen; gamepad; autoplay" className="absolute inset-0 size-full border-0 bg-white" />)
          : <iframe key={k} ref={fr} title={w.title} src={w.url} onLoad={() => setLd(false)} sandbox="allow-scripts allow-same-origin allow-pointer-lock allow-popups allow-popups-to-escape-sandbox allow-forms" referrerPolicy="no-referrer" allow="fullscreen; gamepad; autoplay; clipboard-write" className="absolute inset-0 size-full border-0 bg-white" />}
        {ld && <div className="pl-ld absolute inset-0 grid place-items-center bg-abyss"><div className="flex flex-col items-center gap-4"><AppIcon w={w} size={84} className="loading-pop" /><span className="pl-bar h-1 w-28 overflow-hidden rounded-tag bg-white/10"><i className="block h-full w-1/3 rounded-tag bg-pink" /></span></div></div>}
      </div>
      {fs && <button type="button" onClick={() => setFs(false)} className="pl-fsx press absolute right-3 top-[calc(var(--sat)+8px)] z-20 flex h-9 items-center gap-1.5 rounded-ctl bg-[#121212]/75 px-3 text-[12.5px] font-bold text-ice ring-1 ring-white/15 backdrop-blur-xl"><Minimize2 size={14} />나가기</button>}
    </div>
  )
}
