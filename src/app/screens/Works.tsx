// 작품: 내 스튜디오에 올린 것 전부 · 눌러서 고치기 · 미리 실행
import { useState, type CSSProperties } from 'react'
import { Plus, Play, Heart, Star, MessageSquare, CodeXml, Link2, Pencil } from 'lucide-react'
import { GlassSelect } from '@/components/liquid-glass/glass-select'
import { useStore } from '@/lib/store'
import { ago, avg, bytes, catL, fnum, nLikes, type Studio } from '@/lib/core'
import { AppIcon, BlueBack, SELECT_AZURE, cx } from '../ui'
import { useNav } from '../nav'
import Head from './Head'

const SORT = [{ value: 'up', label: '최근 고친 순' }, { value: 'hot', label: '많이 연 순' }, { value: 'star', label: '별점 순' }, { value: 'fb', label: '반응 많은 순' }]

export default function Works({ S }: { S: Studio }) {
  const works = useStore(s => s.works), cms = useStore(s => s.cms)
  const nav = useNav()
  const [so, setSo] = useState<string | null>('up')
  const nc = (id: string) => cms.filter(c => c.w === id && !c.re).length
  const W = works.filter(w => w.studio === S.id).sort((a, b) => so === 'hot' ? (+(b.plays || 0)) - (+(a.plays || 0)) : so === 'star' ? avg(b) - avg(a) : so === 'fb' ? nc(b.id) - nc(a.id) : (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0))
  return (
    <>
      <Head title="작품" sub={S.name + ' · ' + W.length + '개'} S={S} />
      <div className="px-5">
        <button type="button" onClick={() => nav.edit()} className="press rise group relative flex w-full items-center gap-4 overflow-hidden rounded-hero bg-[#1F2937] p-4 text-left ring-1 ring-[#EC4899]/30">
          <span aria-hidden className="absolute -right-10 -top-12 size-40 rounded-full bg-[#EC4899]/25" />
          <span className="relative grid size-14 place-items-center rounded-card bg-pink text-white shadow-[0_10px_24px_-10px_rgba(236,72,153,.9)]"><Plus size={28} strokeWidth={2.4} /></span>
          <span className="relative"><b className="block text-[18px] font-black text-white">새 작품 올리기</b><small className="text-[13px] text-mist">코드 붙여넣기 · 파일 · 링크 · 꾸미기 · 미리 실행</small></span>
        </button>
      </div>
      {W.length > 1 && <div className="mt-6 flex items-center justify-between px-5"><span className="text-[14px] font-bold text-mist">올린 작품 {W.length}</span><BlueBack><GlassSelect label="" value={so} onValueChange={setSo} options={SORT} className={SELECT_AZURE + ' !w-[10.5rem]'} /></BlueBack></div>}
      <div className="mt-3 flex flex-col gap-2.5 px-5">
        {W.map((w, i) => (
          <div key={w.id} className="rise rounded-card bg-[#1F2937]/75 p-3 ring-1 ring-white/[0.05]" style={{ '--d': i * 35 + 'ms' } as CSSProperties}>
            <button type="button" onClick={() => nav.edit(w.id)} className="press-soft flex w-full items-center gap-3 text-left">
              <AppIcon w={w} size={56} />
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5"><b className="truncate text-[16px] font-extrabold text-white">{w.title}</b><em className="shrink-0 rounded-tag bg-[#EC4899]/20 px-1.5 py-0.5 text-[10.5px] font-black not-italic text-[#F9A8D4]">v{w.ver || 1}</em></span>
                <span className="mt-0.5 flex items-center gap-1.5 text-[12px] text-mist">{w.kind === 'link' ? <Link2 size={12} /> : <CodeXml size={12} />}{catL(w.cat)}{w.kind === 'code' && w.size ? ' · ' + bytes(w.size) : ''}{w.price ? ' · ' + w.price + ' D-ot' : ' · 무료'} · {ago(w.updatedAt || w.createdAt)}</span>
                <span className="mt-1.5 flex items-center gap-3 text-[12px] font-semibold text-white/75"><span className="flex items-center gap-1"><Play size={11} />{fnum(+(w.plays || 0))}</span><span className="flex items-center gap-1"><Heart size={11} />{nLikes(w)}</span><span className="flex items-center gap-1"><Star size={11} />{avg(w) ? avg(w).toFixed(1) : '–'}</span><span className="flex items-center gap-1"><MessageSquare size={11} />{nc(w.id)}</span></span>
              </span>
            </button>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => nav.preview(w)} className="press flex h-10 items-center justify-center gap-1.5 rounded-btn bg-white/[0.07] text-[13.5px] font-bold text-white"><Play size={15} />미리 실행</button>
              <button type="button" onClick={() => nav.edit(w.id)} className={cx('press flex h-10 items-center justify-center gap-1.5 rounded-btn text-[13.5px] font-bold', 'bg-[#EC4899]/18 text-[#F9A8D4]')}><Pencil size={15} />고치기 · 업데이트</button>
            </div>
          </div>
        ))}
        {!W.length && <p className="rounded-card bg-[#1F2937]/50 py-10 text-center text-[14px] leading-relaxed text-mist">아직 올린 작품이 없어요.<br />위의 [새 작품 올리기]로 시작해 보세요.</p>}
      </div>
    </>
  )
}
