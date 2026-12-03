// SPACE 탭 아이콘 (직접 그림) · 꺼짐: 선 / 켜짐: 꽉 찬 모양 + 안쪽 무늬는 렌즈 색으로 파냄
import type { Tab } from './nav'

const CUT = '#3B2A3E'
const SQ = (x: number, y: number, w: number, h: number, r: number) => `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`

export function TabIcon({ k, on }: { k: Tab; on: boolean }) {
  const f = on ? 'currentColor' : 'none'
  const common = { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true, className: 'ti ti-' + k + (on ? ' on' : '') }
  if (k === 'home') return ( // 홈: 스쿼클 집 + 문
    <svg {...common}>
      <path d="M4 10.2 11 4.6a1.6 1.6 0 0 1 2 0l7 5.6c.4.3.6.8.6 1.3V18c0 1.7-1.3 3-3 3H6.4c-1.7 0-3-1.3-3-3v-6.5c0-.5.2-1 .6-1.3z" fill={f} />
      <path className="ti-door" d={SQ(9.8, 14, 4.4, 7, 1.6)} fill={on ? CUT : 'none'} stroke={on ? CUT : 'currentColor'} />
    </svg>
  )
  if (k === 'works') return ( // 작품: 겹친 카드
    <svg {...common}>
      <path className="ti-back" d={SQ(6.5, 3.2, 14.3, 11.6, 3.4)} opacity={on ? 0.55 : 0.8} fill={on ? 'currentColor' : 'none'} />
      <path d={SQ(3.2, 8.8, 14.3, 12, 3.6)} fill={f} />
      <path d="M8.8 13.2v3.6l3.4-1.8z" fill={on ? CUT : 'currentColor'} stroke={on ? CUT : 'currentColor'} strokeWidth={1.4} />
    </svg>
  )
  if (k === 'road') return ( // 로드맵: 깃발 꽂힌 길
    <svg {...common}>
      <path d="M4.5 20.5c3.6 0 3.6-4.2 7.4-4.2s3.8-4 7.6-4" opacity={on ? 1 : 0.85} />
      <g className="ti-flag"><path d="M16.6 12.3V3.6" /><path d="M16.6 3.9h4.2l-1.4 2.2 1.4 2.2h-4.2z" fill={f} /></g>
      <circle cx="4.6" cy="20.4" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  )
  if (k === 'fb') return ( // 피드백: 말풍선 + 점
    <svg {...common}>
      <path d="M7.3 4h9.4c2.3 0 4.1 1.8 4.1 4.1v5.2c0 2.3-1.8 4.1-4.1 4.1h-4l-4.6 3.3c-.5.4-1.2 0-1.2-.6v-2.8c-2-.4-3.6-2.1-3.6-4.1V8.1C3.3 5.8 5 4 7.3 4z" fill={f} />
      {[8.6, 12, 15.4].map((x, i) => <circle key={i} className="ti-dot" style={{ animationDelay: i * 0.08 + 's' }} cx={x} cy="10.7" r="1.15" fill={on ? CUT : 'currentColor'} stroke="none" />)}
    </svg>
  )
  return ( // 스튜디오: 스쿼클 판 + 조절 막대
    <svg {...common}>
      <path d={SQ(3, 3, 18, 18, 6)} fill={f} />
      <path d="M8 7.5v9M12 7.5v9M16 7.5v9" stroke={on ? CUT : 'currentColor'} strokeWidth={1.6} opacity={on ? 0.55 : 0.5} />
      <path className="ti-k1" d={SQ(6.3, 9, 3.4, 2.6, 1)} fill={on ? CUT : 'currentColor'} stroke="none" />
      <path className="ti-k2" d={SQ(10.3, 13, 3.4, 2.6, 1)} fill={on ? CUT : 'currentColor'} stroke="none" />
      <path className="ti-k3" d={SQ(14.3, 10.5, 3.4, 2.6, 1)} fill={on ? CUT : 'currentColor'} stroke="none" />
    </svg>
  )
}
