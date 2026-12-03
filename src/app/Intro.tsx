// 인트로 (약 3.2초 · 누르면 건너뛰기)
//  1. 어둠 속에 팔레트 색 오로라가 천천히 번지고
//  2. 한 줄의 빛 → 거울처럼 마주 보는 두 E가 그 빛에서 짜여 E3가 돼요 (아래 바닥에 흐린 반사)
//  3. 다 짜이는 순간 가로로 긴 빛줄기(아나모픽 플레어)가 지나가고, E3 표면을 빛이 한 번 훑어요
//  4. THRE3RIC 글자가 한 자씩 떠오르고 (E3만 빛나요) SPACE · 핑크와 시안 빛이 양옆에서 번져요
//  5. 가운데부터 둥근 구멍이 열리며 앱이 드러나요
import { useEffect, useRef, useState } from 'react'
import { E3, SPACE_ACCENT as A } from '@/brand/Wordmark'

const PART: [string, number][] = [
  ['stem', 0], ['barL', 0], ['barL', 1], ['barL', 2],
  ['barR', 0], ['barR', 1], ['barR', 2], ['stem', 0],
]
const WORD = ['T', 'H', 'R', 'E', '3', 'R', 'I', 'C']

export default function Intro({ onDone }: { onDone: () => void }) {
  const [out, setOut] = useState(false)
  const [go, setGo] = useState(false)
  const done = useRef(false)
  const finish = () => { if (done.current) return; done.current = true; setOut(true); setTimeout(onDone, 720) }
  // 첫 화면이 실제로 그려진 다음 프레임에 시작해요 (앱이 막 켜질 때 앞부분이 건너뛰어지지 않게)
  useEffect(() => { let r2 = 0; const r1 = requestAnimationFrame(() => { r2 = requestAnimationFrame(() => setGo(true)) }); return () => { cancelAnimationFrame(r1); cancelAnimationFrame(r2) } }, [])
  useEffect(() => { if (!go) return; const t = setTimeout(finish, 3150); return () => clearTimeout(t) }, [go])
  const mark = (id: string, cls = '') => (
    <g className={cls}>{E3.d.map((d, k) => <path key={k} d={d} fill={`url(#${id})`} className={'i3-p i3-' + PART[k][0]} style={{ ['--k' as string]: PART[k][1] }} />)}</g>
  )
  return (
    <div className={'i3 fixed inset-0 z-[100] grid place-items-center overflow-hidden bg-abyss' + (go ? ' go' : '') + (out ? ' out' : '')} onClick={finish} role="presentation">
      <span aria-hidden className="i3-au i3-au1" /><span aria-hidden className="i3-au i3-au2" /><span aria-hidden className="i3-au i3-au3" />
      <span aria-hidden className="i3-flare" />
      <div className="i3-core relative flex w-[min(76vw,330px)] flex-col items-center" aria-hidden="true">
        <span className="i3-line absolute left-[-12%] right-[-12%] top-[calc(26%)] h-px" />
        <svg className="i3-mark relative w-full overflow-visible" viewBox="-16 -16 228 132">
          <defs>
            <linearGradient id="i3f" x1="0" y1="0" x2="0" y2="100" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor={A.hi} /><stop offset=".42" stopColor={A.mid} /><stop offset=".72" stopColor={A.lo} /><stop offset="1" stopColor={A.deep} />
            </linearGradient>
            <linearGradient id="i3s" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".95" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <clipPath id="i3c">{E3.d.map((d, k) => <path key={k} d={d} />)}</clipPath>
            <filter id="i3g" x="-30%" y="-60%" width="160%" height="220%">
              <feGaussianBlur stdDeviation="9" result="b" /><feFlood floodColor={A.glow} floodOpacity=".85" /><feComposite in2="b" operator="in" result="gl" />
              <feMerge><feMergeNode in="gl" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <linearGradient id="i3r" x1="0" y1="0" x2="0" y2="1"><stop offset=".4" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#fff" stopOpacity=".3" /></linearGradient>
            <mask id="i3m" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#i3r)" /></mask>
          </defs>
          {/* 바닥 반사 */}
          <g transform="translate(0 214) scale(1 -1)" mask="url(#i3m)" className="i3-refl">{mark('i3f')}</g>
          <g filter="url(#i3g)">{mark('i3f')}</g>
          <g clipPath="url(#i3c)" className="i3-shine"><g transform="skewX(-16)"><rect className="i3-sweep" x="0" y="-20" width="46" height="140" fill="url(#i3s)" /></g></g>
        </svg>
        <p className="mt-[12%] flex whitespace-nowrap text-[clamp(15px,4.6vw,20px)] font-light uppercase text-white/85">
          {WORD.map((c, i) => <span key={i} className={'i3-ch' + (i === 3 || i === 4 ? ' i3-e3 font-semibold' : '')} style={{ ['--i' as string]: i, ...(i === 3 ? { letterSpacing: '.16em' } : {}) }}>{i === 4 ? <span className="inline-block -scale-x-100" style={{ letterSpacing: 0, marginRight: '.42em' }}>E</span> : c}</span>)}
        </p>
        <p className="i3-sub mt-2.5 flex items-center gap-3 text-[11px] font-semibold uppercase text-mist">
          <i className="i3-rule h-px w-6" />SPACE<i className="i3-rule h-px w-6" />
        </p>
      </div>
      <p className="i3-skip absolute inset-x-0 bottom-[calc(var(--sab)+22px)] text-center text-[12px] text-mist/50">눌러서 건너뛰기</p>
    </div>
  )
}
