// 스튜디오: 이름 · 상징 · 색 · 소개 · 사이트 · 함께 만드는 크루 · 새 스튜디오 · 설정
import { useEffect, useState } from 'react'
import { ExternalLink, LogOut, Plus, X, Search, Save } from 'lucide-react'
import { openStore } from '@/lib/bridge'
import { GlassButton } from '@/components/liquid-glass'
import { Switch } from '@/components/liquid-glass/controls/Switch'
import { logout, space, useStore } from '@/lib/store'
import type { Studio } from '@/lib/core'
import { GLY } from '@/lib/sandbox'
import { Gly, StudioLogo, cx } from '../ui'
import { useNav } from '../nav'
import Head from './Head'

export const EMO = Object.keys(GLY).slice(0, 16)
export const COLS: [string, string][] = [['#EC4899', '#1F2937'], ['#22D3EE', '#164E63'], ['#F472B6', '#831843'], ['#FF8A3D', '#C93800'], ['#5B8CFF', '#2B3FB8'], ['#9B6BFF', '#4A22B8'], ['#29C27F', '#0E7A4E'], ['#FFC233', '#B05A00'], ['#F1F5F9', '#334155'], ['#64748B', '#121212']]

export default function StudioTab({ S }: { S: Studio }) {
  const members = useStore(s => s.members), uid = useStore(s => s.uid), mode = useStore(s => s.mode)
  const nav = useNav()
  const [f, setF] = useState<Partial<Studio>>(S)
  const [fresh, setFresh] = useState(false)
  const [q, setQ] = useState('')
  const [intro, setIntro] = useState(() => localStorage.getItem('s3-intro') !== 'once')
  useEffect(() => { setF(S) }, [S.id])
  useEffect(() => { const h = () => { setFresh(true); setF({ name: '', emoji: '🚀', col: COLS[0], bio: '', members: [] }) }; window.addEventListener('s3-new-studio', h); return () => window.removeEventListener('s3-new-studio', h) }, [])
  const up = (p: Partial<Studio>) => setF(o => ({ ...o, ...p }))
  const dirty = fresh || JSON.stringify([f.name, f.emoji, f.col, f.bio, f.site, f.members]) !== JSON.stringify([S.name, S.emoji, S.col, S.bio, S.site, S.members])
  const crew = (f.members || []).filter(x => x !== (fresh ? uid : S.by))
  const found = q.trim().length >= 1 ? Object.values(members).filter((m: any) => m.nick && String(m.nick).toLowerCase().includes(q.trim().toLowerCase()) && m.id !== uid && !(f.members || []).includes(m.id)).slice(0, 5) : []
  const save = async () => { const id = await space.studioSave(f, fresh ? undefined : S.id); if (id) { if (fresh) { setFresh(false); nav.setSid(id) } navigator.vibrate?.([6, 24, 10]) } }
  return (
    <>
      <Head title={fresh ? '새 스튜디오' : '스튜디오'} sub={fresh ? '이름 · 상징 · 색을 정해요' : '스토어에 보이는 모습이에요'} S={S} />
      <div className="flex flex-col gap-4 px-5">
        <section className="rise relative overflow-hidden rounded-hero p-5 ring-1 ring-white/[0.08]" style={{ background: `linear-gradient(140deg, ${(f.col || COLS[0])[1]}, #121212 85%)` }}>
          <span aria-hidden className="absolute -right-14 -top-16 size-48 rounded-full opacity-70 transition-colors duration-500" style={{ background: (f.col || COLS[0])[0] }} />
          <div className="relative flex items-center gap-3.5">
            <span key={String(f.emoji) + (f.col || []).join()} className="ed-pop"><StudioLogo S={f as Studio} size={64} /></span>
            <div className="min-w-0 flex-1">
              <input value={f.name || ''} onChange={e => up({ name: e.target.value.slice(0, 24) })} placeholder="스튜디오 이름" className="h-11 w-full rounded-btn bg-black/35 px-3.5 text-[18px] font-black text-white outline-none ring-1 ring-white/10 placeholder:font-semibold placeholder:text-white/35 focus:ring-2 focus:ring-pink/60" />
              <small className="mt-1 block text-[11.5px] text-white/55">팔로워 {fresh ? 0 : Object.keys(S.followers || {}).length}{S.verified && !fresh ? ' · 인증됨' : ''}</small>
            </div>
          </div>
        </section>
        <Box t="상징">
          <div className="grid grid-cols-8 gap-1.5">{EMO.map(e => <button key={e} type="button" aria-label={e} onClick={() => up({ emoji: e })} className={cx('press grid aspect-square place-items-center rounded-ctl text-[20px]', f.emoji === e ? 'bg-[#EC4899]/25 ring-2 ring-pink' : 'bg-white/[0.05]')}><Gly e={e} /></button>)}</div>
        </Box>
        <Box t="색">
          <div className="grid grid-cols-5 gap-2">{COLS.map(c => { const on = (f.col || [])[0] === c[0] && (f.col || [])[1] === c[1]; return <button key={c.join()} type="button" aria-label="색" onClick={() => up({ col: c })} className={cx('press aspect-square rounded-btn', on && 'ring-2 ring-white ring-offset-2 ring-offset-[#1F2937]')} style={{ background: `linear-gradient(135deg, ${c[0]} 50%, ${c[1]} 50%)` }} /> })}</div>
        </Box>
        <Box t="소개">
          <textarea value={f.bio || ''} onChange={e => up({ bio: e.target.value.slice(0, 300) })} rows={3} placeholder="어떤 걸 만드는 스튜디오인지 한두 줄로" className="w-full resize-none rounded-btn bg-black/30 p-3.5 text-[15px] leading-relaxed text-white outline-none ring-1 ring-white/10 placeholder:text-white/30 focus:ring-2 focus:ring-pink/60" />
          <input value={f.site || ''} onChange={e => up({ site: e.target.value.slice(0, 200) })} inputMode="url" placeholder="사이트 (선택) https://" className="mt-2 h-11 w-full rounded-btn bg-black/30 px-3.5 text-[15px] text-white outline-none ring-1 ring-white/10 placeholder:text-white/30 focus:ring-2 focus:ring-pink/60" />
        </Box>
        <Box t="함께 만드는 크루" sub="최대 12명 · 같이 작품을 올리고 로드맵을 고칠 수 있어요">
          <div className="flex flex-wrap gap-1.5">
            <span className="flex h-9 items-center gap-1.5 rounded-ctl bg-[#EC4899]/20 px-3 text-[13px] font-bold text-[#F9A8D4]">{(members[fresh ? uid || '' : S.by || ''] || {}).nick || '나'} · 만든 사람</span>
            {crew.map(id => <button key={id} type="button" onClick={() => up({ members: (f.members || []).filter(x => x !== id) })} className="ed-pop press flex h-9 items-center gap-1 rounded-ctl bg-white/[0.08] px-3 text-[13px] font-bold text-white">{(members[id] || {}).nick || '크루원'}<X size={13} /></button>)}
          </div>
          <div className="relative mt-2"><Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-mist" /><input value={q} onChange={e => setQ(e.target.value)} placeholder="닉네임으로 크루 찾기" className="h-11 w-full rounded-btn bg-black/30 pl-10 pr-3.5 text-[15px] text-white outline-none ring-1 ring-white/10 placeholder:text-white/30 focus:ring-2 focus:ring-pink/60" /></div>
          {found.map((m: any) => <button key={m.id} type="button" onClick={() => { up({ members: [...(f.members || []), m.id].slice(0, 12) }); setQ('') }} className="press-soft mt-1 flex w-full items-center gap-2 rounded-btn px-2 py-2 text-left text-[14px] font-semibold text-white"><Plus size={15} className="text-[#F9A8D4]" />{m.nick}</button>)}
        </Box>
        <GlassButton material="tinted" size="lg" className={cx('rounded-btn !text-white transition-colors', dirty ? 'bg-pink shadow-[0_12px_26px_-12px_rgba(236,72,153,.9)]' : 'bg-navy')} icon={<Save />} iconPosition="start" disabled={!dirty} onClick={save}>{fresh ? '스튜디오 열기' : dirty ? '저장하기' : '저장했어요'}</GlassButton>
        {fresh && <button type="button" onClick={() => { setFresh(false); setF(S) }} className="press -mt-2 py-2 text-[14px] font-bold text-mist">취소</button>}

        <h2 className="mt-6 text-[20px] font-extrabold text-white">설정</h2>
        <div className="flex flex-col gap-4 rounded-card bg-[#1F2937]/75 p-4 ring-1 ring-white/[0.06]">
          <Switch label="열 때마다 인트로 보기" description="끄면 하루에 처음 열 때만 보여요" checked={intro} color="#EC4899" onChange={v => { setIntro(v); try { localStorage.setItem('s3-intro', v ? 'always' : 'once') } catch { } }} />
        </div>
        {!fresh && <button type="button" onClick={() => window.dispatchEvent(new Event('s3-new-studio'))} className="press flex h-12 items-center justify-center gap-2 rounded-btn bg-white/[0.07] text-[14.5px] font-bold text-white"><Plus size={17} />스튜디오 하나 더 열기</button>}
        <div className="grid grid-cols-2 gap-2.5">
          <button type="button" onClick={() => openStore((fresh ? '' : '#/studio/' + S.id))} className="press flex h-12 items-center justify-center gap-2 rounded-btn bg-[#164E63] text-[14px] font-bold text-[#A5F3FC]"><ExternalLink size={16} />스토어에서 보기</button>
          <button type="button" onClick={() => logout()} className="press flex h-12 items-center justify-center gap-2 rounded-btn bg-navy text-[14px] font-bold text-ice"><LogOut size={16} />로그아웃</button>
        </div>
        {mode === 'demo' && <p className="text-center text-[12px] text-mist/70">지금은 예시 데이터로 보고 있어요 (주소의 ?demo)</p>}
      </div>
    </>
  )
}

function Box({ t, sub, children }: { t: string; sub?: string; children: React.ReactNode }) {
  return <section className="rise rounded-card bg-[#1F2937]/75 p-4 ring-1 ring-white/[0.06]"><h3 className="text-[15.5px] font-extrabold text-white">{t}</h3>{sub && <p className="mt-0.5 text-[12.5px] text-mist">{sub}</p>}<div className="mt-3">{children}</div></section>
}
