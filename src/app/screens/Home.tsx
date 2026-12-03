// 홈: 내 스튜디오 한눈에 — 숫자 · 바로 할 일 · 새 반응 · 잘나가는 작품 · 라이브 상태
import { type CSSProperties } from 'react'
import { Upload, Radio, ExternalLink, ChevronRight, Play, Heart, Star, Users, MessageSquare, Map as MapIc } from 'lucide-react'
import { GlassButton } from '@/components/liquid-glass'
import { openStore } from '@/lib/bridge'
import { useStore } from '@/lib/store'
import { ago, avg, fnum, liveOn, nLikes, roadProg, type Studio } from '@/lib/core'
import { AppIcon, StudioLogo, cx } from '../ui'
import { useNav } from '../nav'
import Head from './Head'

export const STORE_URL = 'https://eric1013-pro.github.io/thre3ric-store/'
const FB: Record<string, [string, string]> = { idea: ['제안', '#FFC46B'], bug: ['버그', '#FF8A9A'], love: ['칭찬', '#F9A8D4'] }

export default function Home({ S, mine }: { S: Studio; mine: Studio[] }) {
  const works = useStore(s => s.works), cms = useStore(s => s.cms), members = useStore(s => s.members), uid = useStore(s => s.uid)
  const nav = useNav()
  const W = works.filter(w => w.studio === S.id)
  const ids = new Set(W.map(w => w.id))
  const plays = W.reduce((n, w) => n + (+(w.plays || 0)), 0), likes = W.reduce((n, w) => n + nLikes(w), 0)
  const rated = W.filter(w => Object.keys(w.stars || {}).length), rate = rated.length ? rated.reduce((a, w) => a + avg(w), 0) / rated.length : 0
  const fol = Object.keys(S.followers || {}).length
  const fresh = cms.filter(c => ids.has(c.w) && !c.re && c.uid !== uid).sort((a, b) => b.at - a.at).slice(0, 4)
  const open = cms.filter(c => ids.has(c.w) && c.fb && c.st !== 'done').length
  const L = Array.isArray(S.road) ? S.road : []
  const top = [...W].sort((a, b) => (+(b.plays || 0)) - (+(a.plays || 0))).slice(0, 3)
  const live = liveOn(S)
  const C = S.col || ['#EC4899', '#1F2937']
  return (
    <>
      <Head title={S.name} sub={'THRE3RIC SPACE' + (mine.length > 1 ? ' · 스튜디오 ' + mine.length + '곳' : '')} S={S} />
      {/* 스튜디오 카드 */}
      <div className="rise relative mx-5 overflow-hidden rounded-hero p-5 ring-1 ring-white/[0.08]" style={{ background: `linear-gradient(140deg, ${C[1]}, #121212 80%)` }}>
        <span aria-hidden className="absolute -right-16 -top-20 size-56 rounded-full opacity-70" style={{ background: C[0] }} />
        <span aria-hidden className="absolute -bottom-10 left-16 h-16 w-64 rounded-full bg-[#22D3EE]/25" />
        <div className="relative flex items-center gap-3.5">
          <StudioLogo S={S} size={60} />
          <div className="min-w-0 flex-1"><b className="block truncate text-[20px] font-black text-white">{S.name}</b><p className="line-clamp-2 text-[13px] leading-snug text-white/70">{S.bio || '스튜디오 소개를 적어 보세요 · 스튜디오 탭'}</p></div>
        </div>
        <div className="relative mt-4 grid grid-cols-4 gap-2">
          {([['실행', fnum(plays), Play], ['좋아요', fnum(likes), Heart], ['별점', rate ? rate.toFixed(1) : '–', Star], ['팔로워', fnum(fol), Users]] as const).map(([k, v, I], i) => (
            <span key={k} className="rise rounded-btn bg-black/35 px-2.5 py-2.5 backdrop-blur-md" style={{ '--d': 60 + i * 40 + 'ms' } as CSSProperties}>
              <small className="flex items-center gap-1 text-[11px] font-bold text-white/60"><I size={11} />{k}</small><b className="text-[19px] font-black tabular-nums text-white">{v}</b>
            </span>
          ))}
        </div>
      </div>

      {/* 바로 할 일 */}
      <div className="mt-4 grid grid-cols-2 gap-2.5 px-5">
        <GlassButton material="tinted" size="lg" className="rounded-btn bg-pink !text-white shadow-[0_12px_26px_-12px_rgba(236,72,153,.9)]" icon={<Upload />} iconPosition="start" onClick={() => nav.edit()}>새 작품 올리기</GlassButton>
        <GlassButton material="tinted" size="lg" className={cx('rounded-btn', live ? 'bg-[#FF3B5C] !text-white' : 'bg-[#164E63] !text-[#A5F3FC]')} icon={<Radio />} iconPosition="start" onClick={() => nav.host()}>{live ? '라이브 진행 중' : '로드맵 발표'}</GlassButton>
      </div>

      {/* 할 일 요약 */}
      <div className="mt-3 grid grid-cols-2 gap-2.5 px-5">
        <button type="button" onClick={() => nav.setTab('fb')} className="press rise flex items-center gap-3 rounded-card bg-[#1F2937]/80 p-3.5 text-left ring-1 ring-white/[0.06]" style={{ '--d': '120ms' } as CSSProperties}>
          <span className="grid size-10 place-items-center rounded-btn bg-[#FFC46B]/15 text-[#FFC46B]"><MessageSquare size={19} /></span>
          <span className="min-w-0"><b className="block text-[18px] font-black text-white">{open}</b><small className="text-[12px] text-mist">열린 피드백</small></span>
        </button>
        <button type="button" onClick={() => nav.setTab('road')} className="press rise flex items-center gap-3 rounded-card bg-[#1F2937]/80 p-3.5 text-left ring-1 ring-white/[0.06]" style={{ '--d': '160ms' } as CSSProperties}>
          <span className="grid size-10 place-items-center rounded-btn bg-[#22D3EE]/15 text-[#67E8F9]"><MapIc size={19} /></span>
          <span className="min-w-0"><b className="block text-[18px] font-black text-white">{L.length ? roadProg(L) + '%' : '–'}</b><small className="text-[12px] text-mist">로드맵 {L.length}개</small></span>
        </button>
      </div>

      {/* 새 반응 */}
      <section className="mt-9 px-5">
        <div className="mb-2 flex items-end justify-between"><h2 className="text-[21px] font-extrabold text-white">새로 받은 반응</h2>{fresh.length > 0 && <button type="button" onClick={() => nav.setTab('fb')} className="press flex items-center text-[14px] font-bold text-[#F9A8D4]">모두 보기<ChevronRight size={16} /></button>}</div>
        {fresh.length ? <div className="flex flex-col gap-2">{fresh.map((c, i) => { const w = W.find(x => x.id === c.w)!; const f = c.fb && FB[c.fb]; return (
          <button key={c.id} type="button" onClick={() => nav.setTab('fb')} className="press-soft rise flex items-start gap-3 rounded-card bg-[#1F2937]/70 p-3 text-left ring-1 ring-white/[0.05]" style={{ '--d': i * 40 + 'ms' } as CSSProperties}>
            <AppIcon w={w} size={38} />
            <span className="min-w-0 flex-1"><span className="flex items-center gap-1.5"><em className="rounded-tag px-1.5 py-0.5 text-[10.5px] font-black not-italic" style={{ color: f ? f[1] : '#67E8F9', background: (f ? f[1] : '#22D3EE') + '22' }}>{f ? f[0] : '리뷰'}</em><small className="truncate text-[12px] text-mist">{(members[c.uid] || {}).nick || '크루원'} · {ago(c.at)}</small></span>
              <span className="mt-1 line-clamp-2 block text-[14px] leading-snug text-white/90">{c.t}</span></span>
          </button>) })}</div>
          : <p className="rounded-card bg-[#1F2937]/50 py-6 text-center text-[13.5px] text-mist">아직 새 반응이 없어요. 작품을 올리면 여기로 모여요.</p>}
      </section>

      {/* 잘나가는 작품 */}
      {top.length > 0 && <section className="mt-9 px-5">
        <div className="mb-2 flex items-end justify-between"><h2 className="text-[21px] font-extrabold text-white">많이 여는 작품</h2><button type="button" onClick={() => nav.setTab('works')} className="press flex items-center text-[14px] font-bold text-[#F9A8D4]">작품 전체<ChevronRight size={16} /></button></div>
        {top.map((w, i) => (
          <button key={w.id} type="button" onClick={() => nav.edit(w.id)} className="press-soft rise flex w-full items-center gap-3 py-2 text-left" style={{ '--d': i * 40 + 'ms' } as CSSProperties}>
            <b className="w-5 text-center text-[17px] font-black text-[#F9A8D4]">{i + 1}</b><AppIcon w={w} size={46} />
            <span className="min-w-0 flex-1"><b className="block truncate text-[15.5px] font-bold text-white">{w.title}</b><small className="text-[12.5px] text-mist">실행 {fnum(+(w.plays || 0))} · 좋아요 {nLikes(w)}{avg(w) ? ' · ★ ' + avg(w).toFixed(1) : ''}</small></span>
            <ChevronRight size={18} className="text-mist" />
          </button>
        ))}
      </section>}

      <div className="mt-8 px-5">
        <button type="button" onClick={() => openStore('#/studio/' + S.id)} className="press flex items-center justify-between rounded-card bg-[#1F2937]/60 px-4 py-3.5 text-[14px] font-bold text-white ring-1 ring-white/[0.06]">
          <span>THRE3RIC STORE에서 내 스튜디오 보기</span><ExternalLink size={16} className="text-mist" /></button>
      </div>
    </>
  )
}
