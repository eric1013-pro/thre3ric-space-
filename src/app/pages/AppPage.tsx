// 앱 화면: 열기/받기 · 숫자 띠 · 새 소식 · 미리 보기 · 소개 · 다음 계획 · 평가(별 → 리뷰 창이 그 자리에서 열려요) · 피드백 · 정보
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { act, toast, useStore } from '@/lib/store'
import { APP_URL } from '@/lib/bridge'
import { ago, avg, isOrig, bytes, catL, fnum, nLikes, nPlayers, nStars, owns, price, roadOf, roadPub, subUrl, tcOf, PHASE, type Comment, type Phase, type Studio, type Sub, type Work } from '@/lib/core'
import { AppIcon, AppRow, Avatar, Btn, Coin, Empty, IBtn, OrigTag, FIELD, Img, Leaving, SectionHead, Select, SheetHead, SlideConfirm, StarRate, Stars, UpVote, cx, nickOf, vib } from '../kit'
import { Ic } from '../icons'
import { Morph, MenuButton, MenuItem, MenuSep, useMorph, useMorphClose, type MorphCtl } from '../morph'
import { RoadCard } from '../shared/Road'
import { NewsCard } from '../shared/News'
import { useNav } from '../nav'
import PageHead from './PageHead'
import ShareSheet from './ShareSheet'
import { Wallet } from '../shared/Wallet'

const FB: Record<string, { l: string; c: string; ic: string }> = { idea: { l: '제안', c: '#FFC46B', ic: 'idea' }, bug: { l: '버그', c: '#FF8A9A', ic: 'flag' }, love: { l: '칭찬', c: '#FF9BC8', ic: 'heart' } }
export const shareUrl = (w: Work) => APP_URL + '?store#/app/' + w.id
const SPARK = [0, 60, 120, 180, 240, 300]

export default function AppPage({ id, buy }: { id: string; buy?: boolean }) {
  const works = useStore(s => s.works), studios = useStore(s => s.studios), me = useStore(s => s.me), uid = useStore(s => s.uid), isAdmin = useStore(s => s.isAdmin), cms = useStore(s => s.cms), members = useStore(s => s.members)
  const nav = useNav()
  const sc = useRef<HTMLDivElement>(null)
  const w = works.find(x => x.id === id)
  const buyM = useMorph(), writeM = useMorph(), shareM = useMorph()
  const [kind, setKind] = useState<'review' | 'fb'>('review')
  const [notesAll, setNotesAll] = useState(false), [more, setMore] = useState(false)
  const [rvSort, setRvSort] = useState('new'), [fbView, setFbView] = useState('top')
  const [gone, setGone] = useState<Record<string, 1>>({})
  const [asked, setAsked] = useState(0), [pop, setPop] = useState(0), [go, setGo] = useState(0)
  const born = useRef(Date.now())
  const askBtn = useRef<HTMLButtonElement>(null)
  const iconRef = useRef<HTMLSpanElement>(null)
  useEffect(() => { if (buy) setTimeout(() => buyM.open(), 420) }, [])
  if (!w) return <div ref={sc} className="h-full overflow-y-auto"><PageHead scroller={sc} /><Empty icon="info" t="앱을 찾지 못했어요" sub="내려갔거나 주소가 바뀌었을 수 있어요." /></div>
  const S = studios.find(x => x.id === w.studio)
  const own = owns(me, uid, isAdmin, w, S)
  const p = price(w)
  const inMine = ((me && me.stApps) || []).includes(w.id)
  const liked = !!(w.likes || {})[uid || '']
  const C = (w.cover && w.cover.c) || ['#5BAFF9', '#0A1F44']
  const myReview = cms.find(x => x.w === w.id && !x.fb && !x.re && x.uid === uid)
  const stOf = (x: Comment) => (w.stars || {})[x.uid] || 0
  const reviews = cms.filter(x => x.w === w.id && !x.fb && !x.re).sort((a, b) => rvSort === 'hi' ? stOf(b) - stOf(a) || b.at - a.at : rvSort === 'lo' ? (stOf(a) || 9) - (stOf(b) || 9) || b.at - a.at : b.at - a.at)
  const nUp = (x: Comment) => Object.keys(x.ups || {}).length
  const fbs = cms.filter(x => x.w === w.id && x.fb && (fbView === 'top' || fbView === 'new' || x.fb === fbView)).sort((a, b) => fbView === 'new' ? b.at - a.at : nUp(b) - nUp(a) || b.at - a.at)
  const nFbOpen = cms.filter(x => x.w === w.id && x.fb && x.st !== 'done').length
  const remove = (cid: string) => { setGone(g => ({ ...g, [cid]: 1 })); vib(8); setTimeout(() => act.uncomment(cid), 440) }
  const road = roadPub(S).filter(x => x.w === w.id && x.st !== 'done')
  const news = cms.filter(x => x.w === 'news:' + w.studio && x.lk === w.id).sort((a, b) => b.at - a.at).slice(0, 2)
  const myStar = (w.stars || {})[uid || ''] || 0
  const dist = [5, 4, 3, 2, 1].map(n => Object.values(w.stars || {}).filter(v => v === n).length)
  const same = S ? works.filter(x => x.studio === S.id && x.id !== w.id).slice(0, 6) : []
  const write = (k: 'review' | 'fb', el?: HTMLElement | null) => { setKind(k); writeM.open(el) }
  const action = () => { setGo(Date.now()); vib(10); if (own) setTimeout(() => nav.run(w, { from: iconRef.current }), 120); else buyM.open() }
  const openSub = (x: Sub, el: HTMLElement) => { vib(8); nav.run({ ...w, url: subUrl(w, x), title: w.title + ' · ' + x.t }, { from: el }) }
  const like = () => { act.like(w); if (!liked) { setPop(Date.now()); vib([6, 30, 6]) } else vib(5) }
  return (
    <div ref={sc} className="pg h-full overflow-y-auto overscroll-contain">
      <PageHead scroller={sc} title={w.title} at={170}
        right={<MenuButton label="더 보기">
          <MenuItem i={0} icon="share" onSelect={() => shareM.open()}>공유하기</MenuItem>
          <MenuItem i={1} icon="link" onSelect={() => { navigator.clipboard?.writeText(shareUrl(w)).then(() => toast('링크를 복사했어요', 'ok'), () => toast(shareUrl(w))) }}>링크 복사</MenuItem>
          <MenuSep />
          <MenuItem i={2} icon={inMine ? 'minus' : 'plus'} onSelect={() => act.toggleApp(w.id)}>{inMine ? '내 앱에서 빼기' : '내 앱에 담기'}</MenuItem>
          {!w.off && <MenuItem i={3} icon="heart" onSelect={like}>{liked ? '좋아요 취소' : '좋아요'}</MenuItem>}
          {S && <MenuItem i={4} icon="building" onSelect={() => nav.openDev(S)}>{S.name}</MenuItem>}
          <MenuSep />
          <MenuItem i={5} icon="flag" onSelect={() => write('fb')}>피드백 · 버그 알리기</MenuItem>
        </MenuButton>} />

      {/* 위: 표지 색 (아래로 갈수록 배경색으로 녹아요) */}
      <div className="relative overflow-hidden pb-6 pt-[calc(var(--sat)+64px)]" style={{ background: `linear-gradient(180deg, ${C[1]} 0%, ${C[1]} 55%, var(--c-bg) 100%)` }}>
        <span aria-hidden className="absolute -right-24 -top-24 size-[320px] rounded-full opacity-70 blur-xl" style={{ background: C[0] }} />
        <div className="relative flex items-end gap-4 px-5">
          <span ref={iconRef} className="inline-grid rounded-[28px]"><AppIcon w={w} size={118} className="app-pop shadow-[0_20px_40px_-14px_rgba(0,0,0,.6)]" /></span>
          <div className="min-w-0 flex-1 pb-1">
            {isOrig(w) && <OrigTag className="mb-1.5 rise" />}
            <h1 className="text-[24px] font-black leading-tight tracking-[-0.025em] text-white">{w.title}</h1>
            <button type="button" onClick={() => S && nav.openDev(S)} className="press mt-1 flex max-w-full items-center gap-1 truncate text-[14px] font-bold text-white/85">{S ? S.name : '스튜디오'}{S && S.verified && <Ic n="badge" s={14} fill className="shrink-0 text-[#B9DEFF]" />}</button>
            <p className="mt-0.5 truncate text-[12.5px] text-white/60">{catL(w.cat)}{w.tags && w.tags.length ? ' · ' + w.tags.slice(0, 3).map(t => '#' + t).join(' ') : ''}</p>
          </div>
        </div>
      </div>

      {/* 버튼 줄: 열기/받기 · 좋아요 · 공유 — 유리 버튼 · 같은 곡률(14) */}
      <div className="relative -mt-2 flex items-center gap-2.5 px-5">
        <Btn v="acc" mref={buyM.ref} wrap="min-w-[132px] flex-1" className="w-full" onClick={action}
          icon={<span key={go} className={cx('grid place-items-center', go && 'act-kick')}>{own ? <Ic n="play" s={18} fill /> : <Coin size={18} />}</span>}>
          <span key={own ? 'o' : 'b'} className="act-swap">{own ? '열기' : p + ' TC로 받기'}</span>
        </Btn>
        {!w.off && <Btn v={liked ? 'bad' : 'navy'} square aria-pressed={liked} label={liked ? '좋아요 취소' : '좋아요'} onClick={like}
          icon={<span key={pop} className={cx('relative grid place-items-center', pop && 'hb-pop')}><Ic n="heart" s={21} fill={liked} />{pop ? SPARK.map(a => <i key={a} aria-hidden className="hb-spark" style={{ ['--a' as string]: a + 'deg' }} />) : null}</span>} />}
        <IBtn n="share" label="공유" mref={shareM.ref} size="lg" onClick={() => shareM.open()} />
      </div>

      {/* 하위 문서: 같은 저장소 안의 다른 페이지 */}
      {(w.subs || []).length > 0 && (
        <section className="mt-7 px-5">
          <div className="mb-2.5 flex items-end justify-between"><h2 className="text-[19px] font-extrabold text-tx">하위 문서</h2>{w.repo && <span className="flex items-center gap-1 text-[12px] font-semibold text-tx3"><Ic n="code" s={12} />{w.repo}</span>}</div>
          <div className="card overflow-hidden rounded-card">
            {w.subs!.map((x, i) => (
              <button key={x.id} type="button" onClick={e => openSub(x, e.currentTarget.querySelector('[data-ic]') as HTMLElement)} className="press rise flex w-full items-center gap-3 border-b border-line px-3.5 py-3 text-left last:border-0" style={{ '--d': i * 40 + 'ms' } as CSSProperties}>
                <span data-ic className={cx('grid size-10 shrink-0 place-items-center rounded-[12px]', x.old ? 'bg-fill text-tx2' : 'bg-accsoft text-acctx')}><Ic n={x.ic || 'file'} s={20} /></span>
                <span className="min-w-0 flex-1"><b className="flex items-center gap-1.5 text-[15px] font-bold text-tx">{x.t}{x.old && <small className="rounded-tag bg-fill px-1.5 py-px text-[10.5px] font-extrabold text-tx3">예전 버전</small>}</b><small className="block truncate text-[12.5px] text-tx2">{x.d || '/' + x.path}</small></span>
                <Ic n="chevR" s={16} w={2.4} className="text-tx3" />
              </button>
            ))}
          </div>
        </section>
      )}

      {/* 숫자 띠 */}
      <div className="no-bar mt-6 flex overflow-x-auto px-3">
        {(w.off ? [['공식', 'E3 인증', '앱'], [String((w.subs || []).length), '개', '하위 문서']] as [ReactNode, ReactNode, string][] : [[nStars(w) ? avg(w).toFixed(1) : '–', nStars(w) ? <Stars v={avg(w)} size={10} /> : '평가 없음', '평가 ' + nStars(w)], [fnum(nPlayers(w) || 0), '명', '연 크루'], [fnum(w.plays || 0), '회', '실행'], [fnum(nLikes(w)), '명', '좋아요']] as [ReactNode, ReactNode, string][]).concat([ ['v' + (w.ver || 1), ago(w.updatedAt), '버전'], [catL(w.cat), w.kind === 'code' ? '코드' : '링크', '분류']]).map(([a, b, c], i) => (
          <div key={i} className={cx('flex min-w-[92px] flex-col items-center gap-1 px-2 text-center', i && 'border-l border-line')}>
            <span className="text-[11.5px] font-bold uppercase text-tx3">{c}</span><b className="text-[20px] font-black text-tx">{a}</b><span className="text-[11.5px] text-tx2">{b}</span>
          </div>
        ))}
      </div>

      {(w.notes || []).length > 0 && (
        <section className="mt-9 px-5">
          <div className="mb-2 flex items-end justify-between"><h2 className="text-[21px] font-extrabold text-tx">새로운 소식</h2>{(w.notes || []).length > 1 && <button type="button" onClick={() => setNotesAll(!notesAll)} className="press text-[14px] font-bold text-acctx">{notesAll ? '접기' : '버전 기록'}</button>}</div>
          {(notesAll ? w.notes! : w.notes!.slice(0, 1)).map((n, i) => (
            <div key={i} className="rise border-b border-line py-2.5 last:border-0" style={{ '--d': i * 30 + 'ms' } as CSSProperties}>
              <div className="flex justify-between text-[13px] text-tx2"><b className="text-tx">버전 {n.v}</b><span>{ago(n.at)}</span></div>
              <p className="mt-1 text-[15px] leading-relaxed text-tx">{n.t}</p>
            </div>
          ))}
        </section>
      )}
      {news.length > 0 && <section className="mt-6 flex flex-col gap-3 px-5">{news.map((n, i) => <NewsCard key={n.id} n={n} S={S} i={i} />)}</section>}

      {(w.shots || []).length > 0 && (
        <section className="mt-9">
          <h2 className="mb-3 px-5 text-[21px] font-extrabold text-tx">미리 보기</h2>
          <div className="no-bar flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-5 px-5">{w.shots!.map((s, i) => <Img key={i} onError={() => {}} src={s} alt={w.title + ' 화면 ' + (i + 1)} className="h-[360px] shrink-0 snap-start rounded-card object-cover ring-1 ring-line" />)}</div>
        </section>
      )}

      {w.desc && (
        <section className="mt-9 px-5">
          <p className={cx('whitespace-pre-wrap text-[15.5px] leading-[1.7] text-tx', !more && 'line-clamp-4')}>{w.desc}</p>
          {!more && w.desc.split('\n').length + w.desc.length / 60 > 4 && <button type="button" onClick={() => setMore(true)} className="press mt-1 text-[15px] font-bold text-acctx">더 보기</button>}
        </section>
      )}

      {isOrig(w) && <OrigStory w={w} S={S} />}

      {road.length > 0 && S && (
        <section className="mt-9">
          <SectionHead t="다음 업데이트 계획" sub={S.name + '의 로드맵에서'} onMore={() => nav.openDev(S, { sec: 'road' })} />
          <div className="flex flex-col gap-3 px-5">{road.slice(0, 3).map((x, i) => <RoadCard key={x.id} S={S} x={x} i={i} />)}</div>
        </section>
      )}

      {/* 평가 및 리뷰 */}
      <section className="mt-10 px-5">
        <div className="mb-3 flex items-end justify-between"><h2 className="text-[21px] font-extrabold text-tx">{w.off ? '크루 한마디' : '평가 및 리뷰'}</h2>
          <button type="button" onClick={e => write('review', e.currentTarget)} className="btn sm btn-soft"><Ic n="edit" s={15} />{myReview ? '내 리뷰 고치기' : '리뷰 쓰기'}</button></div>
        {!w.off && <><div className="flex items-center gap-5">
          <div className="text-center"><b className="block text-[54px] font-black leading-none tracking-[-0.04em] text-tx">{nStars(w) ? avg(w).toFixed(1) : '–'}</b><span className="text-[12.5px] font-semibold text-tx2">5점 만점 · {nStars(w)}명</span></div>
          <div className="flex flex-1 flex-col gap-1">{dist.map((n, i) => (
            <div key={i} className="flex items-center gap-2"><span className="w-3 text-right text-[11px] text-tx3">{5 - i}</span><span className="h-1.5 flex-1 overflow-hidden rounded-[3px] bg-fill"><span className="bar block h-full rounded-[3px] bg-gold" style={{ width: (nStars(w) ? n / nStars(w) * 100 : 0) + '%' }} /></span></div>
          ))}</div>
        </div>
        <div className="card mt-4 rounded-card px-4 py-3">
          <div className="flex items-center justify-between gap-3"><span className="text-[14px] font-bold text-tx">{myStar ? '내 별점' : '눌러서 평가하기'}</span><StarRate value={myStar} onRate={n => { act.star(w, n); if (!myReview) setAsked(Date.now()) }} size={26} /></div>
          {asked > 0 && <button ref={askBtn} type="button" key={asked} onClick={e => { setAsked(0); write('review', e.currentTarget) }} className="swap-in press mt-2.5 flex w-full items-center justify-between rounded-btn bg-accsoft px-3.5 py-2.5 text-[13.5px] font-bold text-acctx">고마워요! 한 줄 리뷰도 남길까요?<Ic n="chevR" s={16} w={2.4} /></button>}
        </div></>}
        {reviews.length > 1 && <div className="mt-5 flex items-center justify-between"><span className="text-[14px] font-bold text-tx2">리뷰 {reviews.length}</span><Select label="리뷰 정렬" value={rvSort} onChange={setRvSort} options={[{ value: 'new', label: '최신순', icon: 'clock' }, { value: 'hi', label: '별점 높은 순', icon: 'star' }, { value: 'lo', label: '별점 낮은 순', icon: 'chevD' }]} /></div>}
        <div className="mt-3 flex flex-col gap-3">
          {reviews.length ? reviews.slice(0, 6).map((x, i) => <Leaving key={x.id} gone={!!gone[x.id]}><Review x={x} nick={nickOf(members, x.uid, me)} star={(w.stars || {})[x.uid]} mine={x.uid === uid} i={i} fresh={x.at > born.current} onRemove={() => remove(x.id)} /></Leaving>)
            : <p className="py-4 text-center text-[14px] text-tx2">아직 리뷰가 없어요. 첫 리뷰를 남겨 주세요.</p>}
        </div>
      </section>

      {/* 피드백 */}
      <section className="mt-10 px-5">
        <div className="mb-3 flex items-end justify-between"><h2 className="text-[21px] font-extrabold text-tx">피드백 <small className="text-[14px] font-bold text-tx3">{nFbOpen}개 열림</small></h2>
          <button type="button" onClick={e => write('fb', e.currentTarget)} className="btn sm btn-soft"><Ic n="plus" s={15} w={2.4} />남기기</button></div>
        {cms.some(x => x.w === w.id && x.fb) && <div className="mb-3 flex justify-end"><Select label="피드백 보기" value={fbView} onChange={setFbView} options={[{ value: 'top', label: '공감 많은 순', icon: 'arrowUp' }, { value: 'new', label: '최신순', icon: 'clock' }, { value: 'bug', label: '버그만', icon: 'flag' }, { value: 'idea', label: '제안만', icon: 'idea' }, { value: 'love', label: '칭찬만', icon: 'heart' }]} /></div>}
        <div className="flex flex-col gap-2">
          {fbs.length ? fbs.slice(0, 5).map((x, i) => {
            const up = !!(x.ups || {})[uid || '']; const T = FB[x.fb || 'idea'] || FB.idea
            return (
              <Leaving key={x.id} gone={!!gone[x.id]}><div className={cx('card rise flex items-start gap-3 rounded-card p-3.5', x.at > born.current && 'cm-new')} style={{ '--d': i * 35 + 'ms' } as CSSProperties}>
                <span className="mt-0.5 flex shrink-0 items-center gap-1 rounded-tag px-1.5 py-0.5 text-[11px] font-black" style={{ color: T.c, background: T.c + '22' }}><Ic n={T.ic} s={11} w={2.4} />{T.l}</span>
                <span className="min-w-0 flex-1"><p className={cx('text-[14.5px] leading-relaxed', x.st === 'done' ? 'text-tx3 line-through' : 'text-tx')}>{x.t}</p><span className="text-[12px] text-tx3">{nickOf(members, x.uid, me)} · {ago(x.at)}{x.st === 'done' ? ' · 반영 완료' : ''}</span></span>
                {x.uid === uid ? <button type="button" aria-label="지우기" onClick={() => remove(x.id)} className="ibtn sm bg-fill text-bad"><Ic n="trash" s={15} /></button> : <UpVote on={up} n={nUp(x)} onClick={() => act.up(x, 1)} />}
              </div></Leaving>
            )
          }) : <p className="py-4 text-center text-[14px] text-tx2">버그나 바라는 점을 알려 주면 만든 사람이 바로 봐요.</p>}
        </div>
      </section>

      {/* 정보 */}
      <section className="mt-10 px-5">
        <h2 className="mb-2 text-[21px] font-extrabold text-tx">정보</h2>
        {[['제공', S ? S.name : '-'], ['분류', catL(w.cat)], ['종류', w.kind === 'code' ? '코드로 올린 앱 · 기록은 이 기기에 저장돼요' : '링크로 연결된 앱'], ['크기', bytes(w.size) || '-'], ['버전', 'v' + (w.ver || 1)], ['처음 공개', w.createdAt ? new Date(w.createdAt).toLocaleDateString('ko-KR') : '-'], ['가격', p ? p + ' 트릭 코인' : '무료'], ['리믹스', w.remix === false ? '허용 안 함' : '허용'], ...(w.repo ? [['저장소', 'github.com/' + w.repo]] : [])].map(([a, b]) => (
          <div key={a} className="flex justify-between gap-4 border-b border-line py-3 text-[14.5px]"><span className="text-tx2">{a}</span><span className="text-right font-semibold text-tx">{b}</span></div>
        ))}
      </section>

      {same.length > 0 && S && <section className="mt-10"><SectionHead t={S.name + '의 다른 작품'} onMore={() => nav.openDev(S)} />{same.map((x, i) => <AppRow key={x.id} w={x} i={i} onOpen={nav.openApp} onRun={nav.run} />)}</section>}
      <div className="h-[calc(var(--sab)+120px)]" />

      <Morph m={buyM} place="center" width={400} label="구매"><Buy w={w} /></Morph>
      <Morph m={writeM} place="center" width={420} label={kind === 'fb' ? '피드백 남기기' : '리뷰 쓰기'}><Write w={w} kind={kind} mine={myReview} /></Morph>
      <ShareSheet m={shareM} url={shareUrl(w)} head={<AppIcon w={w} size={48} />} it={{ k: 'work', lab: 'E3 STORE', t: w.title, s: [S && S.name, (w.desc || '').split('\n')[0]].filter(Boolean).join(' · ').slice(0, 80), text: shareUrl(w), link: { work: w.id } }} />
    </div>
  )
}

function Review({ x, nick, star, mine, i, fresh, onRemove }: { x: Comment; nick: string; star?: number; mine: boolean; i: number; fresh?: boolean; onRemove: () => void }) {
  return (
    <div className={cx('card rise rounded-card p-4', fresh && 'cm-new')} style={{ '--d': i * 35 + 'ms' } as CSSProperties}>
      <div className="flex items-center gap-2.5"><Avatar uid={x.uid} size={32} /><span className="min-w-0 flex-1"><b className="block truncate text-[14.5px] font-bold text-tx">{nick}</b>{star ? <Stars v={star} size={11} /> : null}</span><span className="text-[12px] text-tx3">{ago(x.at)}{x.ed ? ' · 고침' : ''}</span></div>
      <p className="mt-2 whitespace-pre-wrap text-[14.5px] leading-relaxed text-tx">{x.t}</p>
      {mine && <button type="button" onClick={onRemove} className="btn sm mt-2 !h-8 bg-bad/10 text-bad"><Ic n="trash" s={13} />지우기</button>}
    </div>
  )
}

/** 오리지널 제작 이야기: 기획을 시작한 때 → 공개 · 걸린 시간 · 완료한 계획 · 만든 사람의 한마디 */
function OrigStory({ w, S }: { w: Work; S?: Studio }) {
  const og = w.og || {}
  const since = og.since ? new Date(og.since + '-01').getTime() : 0
  const pub = w.createdAt || Date.now()
  const months = since ? Math.max(1, Math.round((pub - since) / (30.4 * 86400000))) : 0
  const doneN = roadOf(S).filter(x => x.w === w.id && x.st === 'done').length
  const ym = (t: number) => { const d = new Date(t); return d.getFullYear() + '. ' + (d.getMonth() + 1) }
  return (
    <section className="mt-9 px-5">
      <div className="orig-glow card rise relative overflow-hidden rounded-card p-4">
        <div className="flex items-center justify-between"><OrigTag /><small className="text-[12px] font-bold text-tx3">제작 이야기</small></div>
        {since > 0 && <div className="mt-4 flex items-center gap-2">
          <span className="text-center"><b className="block text-[15px] font-black text-tx">{ym(since)}</b><small className="text-[11px] font-bold text-tx3">기획 시작</small></span>
          <span className="relative h-[3px] flex-1 overflow-hidden rounded-[2px] bg-fill"><i className="orig-line absolute inset-y-0 left-0 w-full rounded-[2px]" /></span>
          <span className="rounded-[8px] bg-[#F5C04A]/15 px-2 py-1 text-[12px] font-black text-[#F5C04A]">{months}개월</span>
          <span className="relative h-[3px] flex-1 overflow-hidden rounded-[2px] bg-fill"><i className="orig-line absolute inset-y-0 left-0 w-full rounded-[2px]" style={{ animationDelay: '.25s' }} /></span>
          <span className="text-center"><b className="block text-[15px] font-black text-tx">{ym(pub)}</b><small className="text-[11px] font-bold text-tx3">공개</small></span>
        </div>}
        {og.note && <p className="mt-4 whitespace-pre-wrap text-[14.5px] leading-relaxed text-tx">{og.note}</p>}
        <p className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[12px] font-semibold text-tx2"><span>v{w.ver || 1}까지 다듬었어요</span>{doneN > 0 && <span>완료한 계획 {doneN}개</span>}{S && <span>{S.name}</span>}</p>
      </div>
    </section>
  )
}

/** 사기: 트릭 코인으로 밀어서 결제 (모자라면 그 자리에서 충전) */
function Buy({ w }: { w: Work }) {
  const me = useStore(s => s.me)
  const nav = useNav(), close = useMorphClose()
  const [done, setDone] = useState(false), [charge, setCharge] = useState(false)
  const p = price(w), have = tcOf(me)
  const [start] = useState(have)
  const short = have < p && !done
  return (
    <div>
      <SheetHead title={w.title} sub={done ? '내 앱에 들어왔어요. 언제든 바로 열 수 있어요.' : p + ' 트릭 코인으로 사면 언제든 바로 열 수 있어요.'} icon={<AppIcon w={w} size={52} />} />
      <div className="flex items-center justify-between rounded-btn bg-fill px-4 py-3 text-[14px]"><span className="text-tx2">내 트릭 코인</span><b className={cx('flex items-center gap-1.5 tabular-nums', short ? 'text-bad' : 'text-tx')}><Coin size={16} />{(done ? start : have).toLocaleString()} → {Math.max(0, (done ? start : have) - p).toLocaleString()}</b></div>
      <div className="mt-4">
        {short ? (charge ? <div className="swap-in"><Wallet need={p} onDone={() => setCharge(false)} /></div>
          : <Btn v="soft" className="w-full" icon={<Coin size={16} />} onClick={() => setCharge(true)}>{p - have} TC 모자라요 · 충전하기</Btn>)
          : <SlideConfirm okLabel="구매 완료" busyLabel="결제하는 중" onConfirm={async () => { await act.buy(w); setDone(true) }}>{'밀어서 ' + p + ' TC 결제'}</SlideConfirm>}
      </div>
      {done && <Btn v="acc" className="swap-in mt-3 w-full" wrap="w-full" icon={<Ic n="play" s={17} fill />} onClick={() => { close(); setTimeout(() => nav.run(w), 420) }}>바로 열기</Btn>}
    </div>
  )
}

/** 리뷰 · 피드백 쓰기 */
export function Write({ w, kind, mine: my, test }: { w: Work; kind: 'review' | 'fb'; mine?: Comment; test?: { bt?: string | null; rd: string; v?: number } }) {
  const uid = useStore(s => s.uid)
  const close = useMorphClose()
  const star = (w.stars || {})[uid || ''] || 0
  const edit = kind === 'review' && !!my
  const [t, setT] = useState(edit ? my!.t : ''), [fb, setFb] = useState('idea'), [busy, setBusy] = useState(false)
  const send = async () => {
    if (busy || !t.trim()) return; setBusy(true)
    const ok = edit ? await act.editComment(my!, t) : await act.comment(w, t, kind === 'fb' ? { fb, ...(test ? { bt: test.bt || 'alpha', rd: test.rd } : {}) } : {})
    setBusy(false); if (ok) { vib([6, 30, 10]); close(); toast(kind === 'fb' ? '피드백을 보냈어요. 고마워요!' : edit ? '리뷰를 고쳤어요' : '리뷰를 남겼어요', 'ok') }
  }
  return (
    <div>
      <SheetHead title={test ? '테스트 피드백' : kind === 'fb' ? '피드백 남기기' : edit ? '내 리뷰 고치기' : '리뷰 쓰기'} sub={test ? (test.bt ? PHASE[test.bt as Phase].l + ' ' : '') + '테스트' + (test.v ? ' v' + test.v : '') + '를 써 본 느낌을 보내요. 만든 사람의 분석 탭에 테스트 표시와 함께 모여요.' : kind === 'fb' ? '만든 사람에게 바로 전달돼요. 버그라면 어떻게 하면 생기는지 적어 주세요.' : w.title + '을(를) 써 본 느낌을 크루에게 알려 주세요.'} />
      {kind === 'review' && !w.off && <div className="mb-3 flex justify-center rounded-btn bg-fill py-2"><StarRate value={star} onRate={n => act.star(w, n)} size={28} /></div>}
      {kind === 'fb' && <div className="mb-3 grid grid-cols-3 gap-2">{Object.entries(FB).map(([k, v]) => (
        <button key={k} type="button" onClick={() => { setFb(k); vib(5) }} className={cx('press flex h-11 items-center justify-center gap-1.5 rounded-btn text-[14px] font-extrabold transition-colors duration-300')} style={fb === k ? { background: v.c, color: '#1A1020' } : { background: 'var(--c-fill)', color: v.c }}><Ic n={v.ic} s={16} w={2.2} />{v.l}</button>))}</div>}
      <div className="relative"><textarea data-autofocus value={t} onChange={e => setT(e.target.value)} maxLength={300} rows={4} placeholder={kind === 'fb' ? '예: 소리를 끄는 버튼이 있으면 좋겠어요' : '좋았던 점, 아쉬운 점'} className={FIELD + ' resize-none p-3.5 leading-relaxed'} /><span className={cx('pointer-events-none absolute bottom-2.5 right-3 text-[11.5px] font-bold tabular-nums', t.length > 270 ? 'text-bad' : 'text-tx3')}>{t.length}/300</span></div>
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <Btn v="fill" onClick={close}>취소</Btn>
        <Btn v="acc" onClick={send} disabled={!t.trim() || busy} className="w-full">{busy ? '올리는 중' : kind === 'fb' ? '보내기' : edit ? '고치기' : '올리기'}</Btn>
      </div>
    </div>
  )
}
export type { MorphCtl }
