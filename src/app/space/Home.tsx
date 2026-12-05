// SPACE 홈: 내 프로필(사진 · 트릭 코인 · D-ot) · 내 스튜디오 한눈에 · 바로 할 일 · 새 반응 · 담은 앱 · 설정
import { useEffect, useState, type CSSProperties } from 'react'
import { act, logout, setTheme, useStore, type Theme } from '@/lib/store'
import { DKO_URL, inDko, openShop, toDko } from '@/lib/bridge'
import { ago, avg, fnum, nLikes, roadOf, roadProg, sumSeries, tcOf, type Work } from '@/lib/core'
import { AppIcon, Avatar, Btn, Empty, Coin, Dot, GCard, Seg, Switch, StudioLogo, cx, nickOf, pickFile, vib } from '../kit'
import { Morph, useMorph } from '../morph'
import { Wallet } from '../shared/Wallet'
import { Count } from './Stats'
import { Ic } from '../icons'
import { editPhoto } from '../PhotoEditor'
import { useNav } from '../nav'
import Head from '../shared/Head'
import { Credit } from '../store/Discover'
import { StudioSwitch, useCur } from './common'

const FB: Record<string, [string, string]> = { idea: ['제안', '#FFC46B'], bug: ['버그', '#FF8A9A'], love: ['칭찬', '#F9A8D4'] }

export async function changePic() {
  const [f] = await pickFile('image/*'); if (!f) return
  const r = await editPhoto(f, { aspect: 1, round: true, max: 320, title: '프로필 사진', text: false })
  if (r) await act.setPic(r.url)
}

export default function SpaceHome() {
  const me = useStore(s => s.me), works = useStore(s => s.works), cms = useStore(s => s.cms), uid = useStore(s => s.uid), members = useStore(s => s.members), studios = useStore(s => s.studios), mode = useStore(s => s.mode), theme = useStore(s => s.theme)
  const nav = useNav()
  const wm = useMorph()
  const { S, mine } = useCur()
  const [intro, setIntro] = useState(() => localStorage.getItem('t3-intro') !== 'once')
  useEffect(() => { const f = () => changePic(); window.addEventListener('e3-pic', f); return () => window.removeEventListener('e3-pic', f) }, [])
  const stApps = (me && me.stApps) || []
  const kept = stApps.map(id => works.find(w => w.id === id)).filter(Boolean) as Work[]
  const bought = works.filter(w => (me && (me.owned || {})['app:' + w.id]))
  const recent = ((() => { try { return JSON.parse(localStorage.getItem('t3-recent') || '[]') } catch { return [] } })() as string[]).map(id => works.find(w => w.id === id)).filter(Boolean) as Work[]
  const following = studios.filter(x => (x.followers || {})[uid || ''])
  const myReviews = cms.filter(c => c.uid === uid && !c.re && !c.w.includes(':')).length
  return (
    <>
      <Head title="홈" sub="E3 SPACE" right={S ? <StudioSwitch S={S} /> : undefined} />
      {/* 내 프로필 */}
      <div className="px-5">
        <GCard className="rise relative overflow-hidden rounded-hero p-5">
          <div className="relative flex items-center gap-4">
            <button type="button" onClick={changePic} aria-label="프로필 사진 바꾸기" className="press relative">
              <Avatar m={me} size={72} />
              <span className="bg-acc absolute -bottom-1 -right-1 grid size-7 place-items-center rounded-[10px] text-white ring-2 ring-bg"><Ic n="camera" s={15} w={2.2} /></span>
            </button>
            <div className="min-w-0 flex-1">
              <b className="block truncate text-[22px] font-black tracking-[-0.025em] text-tx">{(me && me.nick) || '크루'}</b>
              <span className="mt-1 flex items-center gap-1.5 text-[14px] font-bold text-tx2"><span ref={wm.ref} data-mw="" className="inline-flex"><button type="button" onClick={() => wm.open()} className="press flex h-8 items-center gap-1.5 rounded-[10px] bg-accsoft pl-1.5 pr-2.5 text-[14px] font-black text-tx"><Coin size={18} /><Count n={tcOf(me)} /><small className="text-[11px] font-extrabold text-acctx">TC</small></button></span><span className="flex items-center gap-1 whitespace-nowrap text-[13px]"><Dot size={15} /><b className="tabular-nums text-tx">{((me && me.coins) || 0).toLocaleString()}</b></span></span>
            </div>
          </div>
          <div className="relative mt-4 grid grid-cols-3 gap-2">
            {([['담은 앱', kept.length, 'box'], ['팔로잉', following.length, 'heart'], ['내 리뷰', myReviews, 'star']] as const).map(([k, v, ic], i) => (
              <span key={k} className="rise rounded-btn bg-fill px-3 py-2.5" style={{ '--d': 60 + i * 40 + 'ms' } as CSSProperties}><small className="flex items-center gap-1 text-[11.5px] font-bold text-tx2"><Ic n={ic} s={12} />{k}</small><b className="text-[19px] font-black text-tx"><Count n={v} /></b></span>))}
          </div>
        </GCard>
        <Morph m={wm} place="anchor" width={330} dim={false} label="트릭 코인 지갑"><Wallet /></Morph>
      </div>

      {/* 내 스튜디오 */}
      <section className="mt-8 px-5">
        <div className="mb-3 flex items-end justify-between"><h2 className="text-[22px] font-extrabold tracking-[-0.025em] text-tx">내 스튜디오</h2>{mine.length > 1 && <span className="text-[13px] font-bold text-tx3">{mine.length}곳</span>}</div>
        {S ? <StudioCard /> : (
          <div className="rise relative overflow-hidden rounded-hero p-6 rim" style={{ background: 'linear-gradient(150deg, #1F2937, #121212)' }}>
            <span aria-hidden className="absolute -right-12 -top-16 size-48 rounded-full bg-pink opacity-40 blur-2xl" />
            <span aria-hidden className="absolute -bottom-10 left-8 h-20 w-56 rounded-full bg-[#22D3EE] opacity-20 blur-2xl" />
            <div className="relative">
              <b className="block text-[20px] font-black text-white">내 스튜디오를 열어 보세요</b>
              <p className="mt-1.5 max-w-[280px] text-[14px] leading-relaxed text-white/70">게임 · 앱을 올리고, 소식을 쓰고, 팀과 아이디어를 나누고, 로드맵으로 크루와 함께 만들어요.</p>
              <Btn v="acc" className="mt-5" icon={<Ic n="plus" s={18} w={2.4} />} onClick={() => nav.push({ k: 'studio', fresh: true })}>스튜디오 열기</Btn>
            </div>
          </div>
        )}
      </section>

      {S && <Reactions S={S.id} />}

      {kept.length > 0 && <Shelf t="담은 앱" sub="DKO 전체 앱에도 같이 보여요" L={kept} />}
      {recent.length > 0 && <Shelf t="최근 연 앱" L={recent.slice(0, 10)} />}
      {bought.length > 0 && <Shelf t="산 앱" L={bought} />}
      {!kept.length && <div className="mt-6"><Empty icon="box" size={92} t="담은 앱이 없어요" sub="STORE 앱 화면의 더 보기 → [내 앱에 담기]로 담아 두면 여기와 DKO에서 바로 열려요." /></div>}

      {/* 설정 */}
      <section className="mt-10 px-5">
        <h2 className="mb-3 text-[20px] font-extrabold text-tx">설정</h2>
        <div className="card flex flex-col gap-4 rounded-card p-4">
          <div><b className="mb-2 block text-[15px] font-bold text-tx">화면 모드</b><p className="-mt-1.5 mb-2.5 text-[12.5px] text-tx2">STORE와 SPACE 배경이 같이 바뀌어요</p>
            <Seg value={theme} onChange={(v: Theme) => setTheme(v)} options={[{ value: 'dark', label: <><Ic n="moon" s={15} />다크</> }, { value: 'light', label: <><Ic n="sun" s={15} />라이트</> }, { value: 'system', label: <><Ic n="auto" s={15} />기기 따라</> }]} /></div>
          <i className="h-px bg-line" />
          <button type="button" onClick={() => nav.push({ k: 'help' })} className="press-soft -my-1 flex items-center gap-3 rounded-btn py-1 text-left"><span className="grid size-9 place-items-center rounded-[11px] bg-accsoft text-acctx"><Ic n="info" s={18} /></span><span className="flex-1"><b className="block text-[15px] font-bold text-tx">도움말</b><small className="text-[12.5px] text-tx2">STORE · SPACE · 트릭 코인 · 팀</small></span><Ic n="chevR" s={17} className="text-tx3" /></button>
          <i className="h-px bg-line" />
          <Switch label="열 때마다 인트로 보기" sub="끄면 하루에 처음 열 때만 보여요" checked={intro} onChange={v => { setIntro(v); try { localStorage.setItem('t3-intro', v ? 'always' : 'once') } catch { } }} />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          {inDko() ? <Btn v="navy" className="col-span-2 w-full" icon={<Ic n="chevL" s={18} />} onClick={toDko}>DKO로 돌아가기</Btn> : <>
            <Btn v="navy" className="w-full" icon={<Ic n="external" s={17} />} onClick={() => window.open(DKO_URL, '_blank')}>DKO 열기</Btn>
            <Btn v="navy" className="w-full" icon={<Ic n="logout" s={17} />} onClick={() => logout()} disabled={mode === 'demo'}>로그아웃</Btn></>}
        </div>
        {mode === 'demo' && <p className="mt-3 text-center text-[12px] text-tx3">지금은 예시 데이터로 보고 있어요</p>}
      </section>
      <Credit />
      <span className="hidden">{nickOf(members, uid || '', me)}</span>
    </>
  )
}

function StudioCard() {
  const works = useStore(s => s.works), cms = useStore(s => s.cms)
  const nav = useNav()
  const { S } = useCur(); if (!S) return null
  const W = works.filter(w => w.studio === S.id)
  const plays = W.reduce((n, w) => n + (+(w.plays || 0)), 0), likes = W.reduce((n, w) => n + nLikes(w), 0)
  const rated = W.filter(w => Object.keys(w.stars || {}).length), rate = rated.length ? rated.reduce((a, w) => a + avg(w), 0) / rated.length : 0
  const L = roadOf(S), open = cms.filter(c => W.some(w => w.id === c.w) && c.fb && c.st !== 'done').length
  const today = sumSeries(W, 1)[0]
  const C = S.col || ['#EC4899', '#1F2937']
  const go = (fn: () => void) => () => { vib(6); fn() }
  return (
    <div className="rise overflow-hidden rounded-hero rim" style={{ background: `linear-gradient(145deg, ${C[1]}, color-mix(in oklab, ${C[1]} 40%, #0B0C0F) 85%)` }}>
      <div className="relative p-5">
        <span aria-hidden className="absolute -right-16 -top-20 size-56 rounded-full opacity-60 blur-2xl" style={{ background: C[0] }} />
        <button type="button" onClick={() => nav.push({ k: 'studio' })} className="press-soft relative flex w-full items-center gap-3.5 text-left">
          <StudioLogo S={S} size={60} />
          <span className="min-w-0 flex-1"><b className="block truncate text-[20px] font-black text-white">{S.name}</b><span className="line-clamp-1 text-[13px] text-white/70">{S.bio || '스튜디오 소개를 적어 보세요'}</span></span>
          <Ic n="chevR" s={20} className="text-white/60" />
        </button>
        <div className="relative mt-4 grid grid-cols-4 gap-2">
          {([['실행', fnum(plays)], ['좋아요', fnum(likes)], ['별점', rate ? rate.toFixed(1) : '–'], ['팔로워', fnum(Object.keys(S.followers || {}).length)]] as const).map(([k, v]) => (
            <span key={k} className="rounded-btn bg-black/30 px-2.5 py-2.5 backdrop-blur-md"><small className="block text-[11px] font-bold text-white/60">{k}</small><b className="text-[18px] font-black tabular-nums text-white">{v}</b></span>))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 border-t border-white/10 bg-black/20 p-3">
        <Quick ic="upload" t="새 작품 올리기" s={'작품 ' + W.length + '개'} on={go(() => nav.edit())} hot />
        <Quick ic="image" t="소식 쓰기" s="사진 · 글" on={go(() => nav.push({ k: 'news' }))} />
        <Quick ic="road" t="로드맵" s={L.length ? '진행률 ' + roadProg(L) + '%' : '계획 추가'} on={go(() => nav.setSTab('road'))} />
        <Quick ic="chart" t="분석" s={'오늘 ' + today + '명 · 피드백 ' + open} on={go(() => nav.setSTab('stats'))} />
      </div>
    </div>
  )
}
function Quick({ ic, t, s, on, hot }: { ic: string; t: string; s: string; on: () => void; hot?: boolean }) {
  return (
    <button type="button" onClick={on} className={cx('press flex items-center gap-2.5 rounded-btn p-2.5 text-left', hot ? 'bg-white/15' : 'bg-white/[0.07]')}>
      <span className={cx('grid size-10 shrink-0 place-items-center rounded-ctl text-white', hot ? 'btn-acc' : 'bg-white/10')}><Ic n={ic} s={19} /></span>
      <span className="min-w-0"><b className="block truncate text-[14px] font-extrabold text-white">{t}</b><small className="block truncate text-[11.5px] text-white/60">{s}</small></span>
    </button>
  )
}

function Reactions({ S }: { S: string }) {
  const works = useStore(s => s.works), cms = useStore(s => s.cms), uid = useStore(s => s.uid), members = useStore(s => s.members), me = useStore(s => s.me)
  const nav = useNav()
  const W = works.filter(w => w.studio === S); const ids = new Set(W.map(w => w.id))
  const L = cms.filter(c => ids.has(c.w) && !c.re && c.uid !== uid).sort((a, b) => b.at - a.at).slice(0, 3)
  if (!L.length) return null
  return (
    <section className="mt-8 px-5">
      <div className="mb-2 flex items-end justify-between"><h2 className="text-[20px] font-extrabold text-tx">새로 받은 반응</h2><button type="button" onClick={() => { nav.setSTab('stats'); setTimeout(() => window.dispatchEvent(new CustomEvent('e3-stats', { detail: 'fb' })), 60) }} className="press flex items-center text-[14px] font-bold text-acctx">모두 보기<Ic n="chevR" s={16} w={2.2} /></button></div>
      <div className="flex flex-col gap-2">{L.map((c, i) => { const w = W.find(x => x.id === c.w)!; const f = c.fb && FB[c.fb]; return (
        <div key={c.id} className="card rise flex items-start gap-3 rounded-card p-3" style={{ '--d': i * 40 + 'ms' } as CSSProperties}>
          <AppIcon w={w} size={38} />
          <span className="min-w-0 flex-1"><span className="flex items-center gap-1.5"><em className="rounded-tag px-1.5 py-0.5 text-[10.5px] font-black not-italic" style={{ color: f ? f[1] : '#22D3EE', background: (f ? f[1] : '#22D3EE') + '22' }}>{f ? f[0] : '리뷰'}</em><small className="truncate text-[12px] text-tx3">{nickOf(members, c.uid, me)} · {ago(c.at)}</small></span>
            <span className="mt-1 line-clamp-2 block text-[14px] leading-snug text-tx">{c.t}</span></span>
        </div>) })}</div>
    </section>
  )
}

function Shelf({ t, sub, L }: { t: string; sub?: string; L: Work[] }) {
  const nav = useNav()
  return (
    <section className="mt-8">
      <div className="mb-3 px-5"><h2 className="text-[20px] font-extrabold text-tx">{t}</h2>{sub && <p className="text-[12.5px] text-tx2">{sub}</p>}</div>
      <div className="no-bar flex gap-3 overflow-x-auto px-5 pb-1">{L.map((w, i) => (
        <button key={w.id} type="button" onClick={() => nav.run(w)} className="rise press flex w-[70px] shrink-0 flex-col items-center gap-1.5" style={{ '--d': i * 30 + 'ms' } as CSSProperties}>
          <AppIcon w={w} size={64} /><span className="w-full truncate text-center text-[12px] font-semibold text-tx">{w.title}</span></button>))}</div>
    </section>
  )
}
