// 로드맵: 상태별로 모아 보고 · 눌러서 고치고 · 순서를 바꾸고 · 발표를 시작해요
// 스토어의 스튜디오 페이지 · 작품 화면 '다음 업데이트 계획'에 그대로 나와요 (공개한 것만)
import { useState, type CSSProperties } from 'react'
import { Plus, Radio, CalendarDays, Heart, ChevronUp, ChevronDown, EyeOff, Pencil, Trash2 } from 'lucide-react'
import { GlassButton } from '@/components/liquid-glass'
import { GlassDialog, GlassDialogClose, GlassDialogContent, GlassDialogFooter, GlassDialogTitle } from '@/components/liquid-glass/glass-dialog'
import { GlassSelect } from '@/components/liquid-glass/glass-select'
import { RangeSlider } from '@/components/liquid-glass/controls/RangeSlider'
import { Switch } from '@/components/liquid-glass/controls/Switch'
import { space, useStore } from '@/lib/store'
import { RD_ST, dueL, liveOn, roadFans, roadProg, type Road, type Studio } from '@/lib/core'
import { AppIcon, cx, sinkDialog } from '../ui'
import { useNav } from '../nav'
import Head from './Head'

const ORDER = ['doing', 'test', 'plan', 'done']

export default function RoadTab({ S }: { S: Studio }) {
  const works = useStore(s => s.works)
  const nav = useNav()
  const L: Road[] = Array.isArray(S.road) ? S.road : []
  const [ed, setEd] = useState<Partial<Road> | null>(null)
  const live = liveOn(S)
  const pub = L.filter(x => x.pub !== false)
  return (
    <>
      <Head title="로드맵" sub={S.name + ' · 계획 ' + L.length + '개'} S={S} />
      <div className="px-5">
        <div className="rise rounded-hero bg-[#1F2937]/80 p-4 ring-1 ring-white/[0.06]">
          <div className="flex items-end justify-between"><div><small className="text-[12px] font-bold text-mist">전체 진행률</small><b className="block text-[34px] font-black leading-none tabular-nums text-white">{roadProg(L)}<small className="text-[18px]">%</small></b></div>
            <span className="text-right text-[12.5px] font-semibold text-mist">공개 {pub.length} · 완료 {L.filter(x => x.st === 'done').length}<br />기대하는 크루 {L.reduce((n, x) => n + roadFans(x), 0)}</span></div>
          <div className="mt-3 h-2 overflow-hidden rounded-tag bg-white/10"><span className="bar block h-full rounded-tag" style={{ width: roadProg(L) + '%', background: 'linear-gradient(90deg,#EC4899,#22D3EE)' }} /></div>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <GlassButton material="tinted" size="lg" className="rounded-btn bg-pink !text-white" icon={<Plus />} iconPosition="start" onClick={() => setEd({ st: 'plan', p: 0, pub: true })}>계획 추가</GlassButton>
          <GlassButton material="tinted" size="lg" className={cx('rounded-btn', live ? 'live-on bg-[#FF3B5C] !text-white' : 'bg-[#164E63] !text-[#A5F3FC]')} icon={<Radio />} iconPosition="start" disabled={!pub.length} onClick={() => nav.host()}>{live ? '라이브 이어 하기' : '발표 시작'}</GlassButton>
        </div>
      </div>
      {ORDER.map(st => {
        const G = L.filter(x => x.st === st); if (!G.length) return null
        const T = RD_ST[st]
        return (
          <section key={st} className="mt-8 px-5">
            <h2 className="mb-2.5 flex items-center gap-2 text-[17px] font-extrabold text-white"><i className="size-2.5 rounded-[3px]" style={{ background: T.c }} />{T.l}<small className="text-[13px] font-bold text-mist">{G.length}</small></h2>
            <div className="flex flex-col gap-2.5">
              {G.map((x, i) => { const W = x.w ? works.find(w => w.id === x.w) : undefined; const idx = L.findIndex(y => y.id === x.id); return (
                <div key={x.id} className="rise rounded-card bg-[#1F2937]/75 p-3.5 ring-1 ring-white/[0.05]" style={{ '--d': i * 35 + 'ms' } as CSSProperties}>
                  <button type="button" onClick={() => setEd(x)} className="press-soft block w-full text-left">
                    <span className="flex items-center gap-2 text-[12px] font-semibold text-mist"><CalendarDays size={12} />{dueL(x.due)}{x.pub === false && <span className="flex items-center gap-1 rounded-tag bg-white/10 px-1.5 py-0.5 text-[10.5px] font-black text-white/70"><EyeOff size={10} />비공개</span>}<span className="ml-auto flex items-center gap-1"><Heart size={11} />{roadFans(x)}</span></span>
                    <b className="mt-1 block text-[16px] font-extrabold leading-snug text-white">{x.t}</b>
                    {x.d && <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-white/65">{x.d}</p>}
                    <span className="mt-2.5 flex items-center gap-2.5"><span className="h-1.5 flex-1 overflow-hidden rounded-tag bg-white/10"><span className="bar block h-full rounded-tag" style={{ width: (x.st === 'done' ? 100 : +(x.p || 0)) + '%', background: T.c }} /></span><small className="w-9 text-right text-[11.5px] font-bold tabular-nums text-mist">{x.st === 'done' ? 100 : +(x.p || 0)}%</small></span>
                    {W && <span className="mt-2.5 flex items-center gap-2 rounded-btn bg-black/25 p-2"><AppIcon w={W} size={26} /><b className="truncate text-[13px] text-white/90">{W.title}</b></span>}
                  </button>
                  <div className="mt-2.5 flex items-center gap-1.5">
                    <Mini label="위로" disabled={idx <= 0} onClick={() => space.rdMove(S.id, x.id, -1)}><ChevronUp size={15} /></Mini>
                    <Mini label="아래로" disabled={idx >= L.length - 1} onClick={() => space.rdMove(S.id, x.id, 1)}><ChevronDown size={15} /></Mini>
                    <span className="flex-1" />
                    {st !== 'done' && <button type="button" onClick={() => space.rdSave(S.id, { ...x, st: ({ plan: 'doing', doing: 'test', test: 'done' } as Record<string, Road['st']>)[st] })} className="press h-8 rounded-ctl bg-white/[0.07] px-3 text-[12.5px] font-bold text-white">{st === 'plan' ? '시작하기' : st === 'doing' ? '테스트로' : '완료하기'}</button>}
                    <Mini label="고치기" onClick={() => setEd(x)}><Pencil size={14} /></Mini>
                  </div>
                </div>) })}
            </div>
          </section>
        )
      })}
      {!L.length && <p className="mx-5 mt-8 rounded-card bg-[#1F2937]/50 py-10 text-center text-[14px] leading-relaxed text-mist">아직 계획이 없어요.<br />다음에 만들 것을 적어 두면 크루가 '기대돼요'를 눌러요.</p>}
      <RoadEdit S={S} x={ed} onClose={() => setEd(null)} />
    </>
  )
}

function Mini({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return <button type="button" aria-label={label} disabled={disabled} onClick={onClick} className="press grid size-8 place-items-center rounded-ctl bg-white/[0.07] text-white disabled:opacity-30">{children}</button>
}

/* 계획 쓰기 · 고치기 (유리 창) */
function RoadEdit({ S, x, onClose }: { S: Studio; x: Partial<Road> | null; onClose: () => void }) {
  const works = useStore(s => s.works)
  const [f, setF] = useState<Partial<Road>>({})
  const [last, setLast] = useState<Partial<Road> | null>(null)
  if (x && x !== last) { setLast(x); setF({ ...x }) }
  const up = (p: Partial<Road>) => setF(o => ({ ...o, ...p }))
  const W = works.filter(w => w.studio === S.id)
  const edit = !!(last && last.id)
  return (
    <GlassDialog open={!!x} onOpenChange={o => { if (!o) onClose() }}>
      <GlassDialogContent className="!w-[min(28rem,calc(100%-1.5rem))]">
        <GlassDialogTitle>{edit ? '계획 고치기' : '새 계획'}</GlassDialogTitle>
        <input value={f.t || ''} onChange={e => up({ t: e.target.value.slice(0, 60) })} placeholder="예: 멀티 플레이 · 친구와 같이 달리기" className="h-12 w-full rounded-btn bg-black/30 px-4 text-[16px] font-bold outline-none ring-1 ring-white/10 placeholder:font-medium placeholder:opacity-40 focus:ring-2 focus:ring-pink/60" />
        <textarea value={f.d || ''} onChange={e => up({ d: e.target.value.slice(0, 600) })} rows={3} placeholder="무엇을 · 왜 만드는지 (발표 화면에 나와요)" className="w-full resize-none rounded-btn bg-black/30 p-3.5 text-[15px] leading-relaxed outline-none ring-1 ring-white/10 placeholder:opacity-40 focus:ring-2 focus:ring-pink/60" />
        <div className="grid grid-cols-4 gap-1.5">{ORDER.slice().sort((a, b) => ['plan', 'doing', 'test', 'done'].indexOf(a) - ['plan', 'doing', 'test', 'done'].indexOf(b)).map(k => (
          <button key={k} type="button" onClick={() => up({ st: k as Road['st'] })} className={cx('press h-10 rounded-ctl text-[13px] font-extrabold ring-1 transition-colors duration-300')} style={f.st === k ? { background: RD_ST[k].c, color: '#121212', boxShadow: 'none' } : { background: 'rgba(0,0,0,.25)', color: RD_ST[k].c, boxShadow: `inset 0 0 0 1px ${RD_ST[k].c}55` }}>{RD_ST[k].l}</button>))}</div>
        {f.st !== 'done' && <div className="rounded-btn bg-black/20 px-3 py-2"><RangeSlider label={'진행률 ' + (f.p || 0) + '%'} value={+(f.p || 0)} onChange={v => up({ p: Math.round(v) })} min={0} max={100} step={5} color="#EC4899" size="sm" showValue /></div>}
        <div className="grid grid-cols-2 gap-2">
          <label className="flex flex-col gap-1 text-[12px] font-bold opacity-75">언제쯤<input type="month" value={f.due || ''} onChange={e => up({ due: e.target.value })} className="h-11 rounded-btn bg-black/30 px-3 text-[15px] font-semibold opacity-100 outline-none ring-1 ring-white/10 [color-scheme:dark]" /></label>
          <div className="flex flex-col gap-1 text-[12px] font-bold"><span className="opacity-75">연결할 작품</span>
            <GlassSelect label="" value={f.w || 'none'} onValueChange={v => up({ w: v === 'none' ? null : v })} options={[{ value: 'none', label: '없음' }, ...W.map(w => ({ value: w.id, label: w.title }))]} className="!w-full !gap-0 [&>:first-child]:hidden" />
          </div>
        </div>
        <Switch label="스토어에 공개" description="끄면 나만 봐요 (발표에도 안 나와요)" checked={f.pub !== false} color="#EC4899" onChange={v => up({ pub: v })} />
        <GlassDialogFooter>
          {edit && <GlassDialogClose className="!text-[#FDA4AF]" action={async () => { await sinkDialog(260); await space.rdDel(S.id, last!.id!) }}><Trash2 size={15} />지우기</GlassDialogClose>}
          <GlassDialogClose action={() => sinkDialog()}>취소</GlassDialogClose>
          <GlassDialogClose variant="solid" disabled={!(f.t || '').trim()} action={async () => { const p = sinkDialog(); const ok = await space.rdSave(S.id, f); await p; if (!ok) throw new Error('fail') }}>{edit ? '고치기' : '올리기'}</GlassDialogClose>
        </GlassDialogFooter>
      </GlassDialogContent>
    </GlassDialog>
  )
}
