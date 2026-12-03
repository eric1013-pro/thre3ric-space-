// 작품 올리기 · 고치기 (새로 설계)
//  ① 올리기: 코드(붙여넣기 · 파일) 또는 링크 — 크기 막대 · 예시 코드 · 바로 미리 실행
//  ② 꾸미기: 아이콘 그림/이모지/사진 · 두 가지 색 · 스크린샷
//  ③ 소개: 이름 · 설명 · 분류 · 태그 · 가격 · 리믹스
//  ④ 공개: 확인 목록 · 스토어에 보일 모습 · (고칠 땐) 업데이트 노트 · 밀어서 공개
// 맨 위 카드는 고치는 대로 바로 바뀌어요. 새 작품은 적는 대로 이 기기에 임시 저장돼요.
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { CodeXml, Link2, FileUp, ClipboardPaste, Sparkles, Play, Check, X, ImagePlus, Trash2, Plus, TriangleAlert, ExternalLink, Map as MapIc, ChevronRight } from 'lucide-react'
import { GlassButton, GlassSlideToConfirm } from '@/components/liquid-glass'
import { GlassDialog, GlassDialogClose, GlassDialogContent, GlassDialogDescription, GlassDialogFooter, GlassDialogTitle } from '@/components/liquid-glass/glass-dialog'
import { Switch } from '@/components/liquid-glass/controls/Switch'
import { act, bytesOf, space, ST_MAX, useStore, type Draft } from '@/lib/store'
import { ST_CAT, bytes, catL, type Studio, type Work } from '@/lib/core'
import { GLY } from '@/lib/sandbox'
import { AppIcon, Gly, StudioLogo, cx, sinkDialog } from '../ui'
import { useNav } from '../nav'
import PageHead from './PageHead'
import { STORE_URL } from '../screens/Home'

const STEPS = ['올리기', '꾸미기', '소개', '공개']
const PAL: [string, string][] = [['#EC4899', '#1F2937'], ['#22D3EE', '#164E63'], ['#F472B6', '#831843'], ['#FF8A3D', '#C93800'], ['#5B8CFF', '#2B3FB8'], ['#9B6BFF', '#4A22B8'], ['#29C27F', '#0E7A4E'], ['#FFC233', '#B05A00'], ['#F1F5F9', '#334155'], ['#64748B', '#121212']]
const EMOJI = ['🎯', '🏎️', '🧠', '🎲', '🃏', '🎤', '📚', '🧭', '🛸', '👾', '🐱', '🍀', '🌊', '❄️', '🍩', '⚔️']
const PRICES = [0, 50, 100, 300, 500, 1000]
const SAMPLE = `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>
body{margin:0;height:100vh;display:grid;place-items:center;background:radial-gradient(circle at 50% 30%,#334155,#121212);color:#F1F5F9;font:700 18px system-ui;touch-action:manipulation;overflow:hidden}
#b{width:150px;height:150px;border-radius:40px;border:0;background:linear-gradient(160deg,#F472B6,#BE185D);color:#fff;font:900 46px system-ui;box-shadow:0 10px 0 #831843,0 20px 40px #0008;transition:transform .08s}
#b:active{transform:translateY(8px);box-shadow:0 2px 0 #831843}p{opacity:.7;font-size:14px;text-align:center}
</style></head><body><div style="text-align:center"><h2 id="s">0</h2><button id="b">E3</button><p>10초 안에 몇 번 누를 수 있나요?<br>최고 기록은 저장돼요</p></div>
<script>let n=0,t=null,best=+localStorage.getItem('best')||0;const s=document.getElementById('s'),b=document.getElementById('b');b.onclick=()=>{if(!t){t=setTimeout(()=>{b.disabled=true;best=Math.max(best,n);localStorage.setItem('best',best);s.textContent=n+'번 · 최고 '+best;},10000)}if(b.disabled)return;n++;s.textContent=n}<\/script></body></html>`

const blank = (studio: string): Draft => ({ studio, title: '', desc: '', cat: 'game', tags: [], kind: 'code', url: '', code: '', cover: { e: '🎮', c: PAL[0] }, price: 0, remix: true, shots: [], note: '' })
const DKEY = 's3-draft-new'

export default function Editor({ S, id, step: step0 }: { S: Studio; id?: string; step?: number }) {
  const works = useStore(s => s.works)
  const nav = useNav()
  const old = id ? works.find(w => w.id === id) : undefined
  const [d, setD] = useState<Draft>(() => {
    if (old) return { studio: old.studio, title: old.title, desc: old.desc || '', cat: old.cat || 'game', tags: old.tags || [], kind: old.kind, url: old.url || '', code: null, cover: { e: (old.cover && old.cover.e) || '🎮', c: ((old.cover && old.cover.c) || PAL[0]) as [string, string], img: (old.cover && old.cover.img) || null }, price: +(old.price || 0), remix: old.remix !== false, shots: old.shots || [], note: '' }
    try { const x = JSON.parse(localStorage.getItem(DKEY) || 'null'); if (x && x.studio === S.id) return { ...blank(S.id), ...x } } catch { }
    return blank(S.id)
  })
  const [step, setStep] = useState(step0 || 0)
  const [done, setDone] = useState<string | null>(null)
  const [ask, setAsk] = useState(false)
  const sc = useRef<HTMLDivElement>(null)
  const up = (p: Partial<Draft>) => setD(x => ({ ...x, ...p }))
  // 새 작품은 적는 대로 임시 저장 (코드는 2MB까지만)
  useEffect(() => { if (id) return; const t = setTimeout(() => { try { const c = d.code && d.code.length > 2e6 ? '' : d.code; localStorage.setItem(DKEY, JSON.stringify({ ...d, code: c })) } catch { } }, 400); return () => clearTimeout(t) }, [d, id])
  useEffect(() => { sc.current && sc.current.scrollTo({ top: 0, behavior: 'smooth' }) }, [step])
  const size = d.code != null ? bytesOf(d.code || '') : (old && old.size) || 0
  const okSrc = d.kind === 'link' ? /^https:\/\/\S+\.\S+/i.test(d.url) : (d.code == null ? !!old : (d.code || '').trim().length >= 20 && size <= ST_MAX)
  const checks: [string, boolean, number][] = [['코드 또는 링크', okSrc, 0], ['아이콘 · 색', !!(d.cover.e || d.cover.img), 1], ['작품 이름', d.title.trim().length > 0, 2], ['소개 한 줄', d.desc.trim().length > 0, 2]]
  const ready = checks[0][1] && checks[2][1]
  const draftWork = { id: id || 'draft', studio: S.id, title: d.title || '이름 없는 작품', kind: d.kind, url: d.url, cover: d.cover, desc: d.desc, cat: d.cat } as Work
  const preview = async () => {
    if (d.kind === 'code') { let code = d.code; if (code == null && id) code = await act.code(id); if (!code || code.trim().length < 20) return; nav.preview({ ...draftWork, _code: code } as any) }
    else if (okSrc) nav.preview(draftWork)
  }
  const publish = async () => { const r = await space.workSave(d, id); if (!r) throw new Error('fail'); if (!id) try { localStorage.removeItem(DKEY) } catch { } ; navigator.vibrate?.([12, 40, 18]); setTimeout(() => setDone(r), 650) }
  if (done) return <Done S={S} id={done} edit={!!id} title={d.title} />
  return (
    <div ref={sc} className="h-full overflow-y-auto overscroll-contain">
      <PageHead scroller={sc} title={id ? '작품 고치기' : '새 작품'} at={10} />
      <div className="px-5 pt-[calc(var(--sat)+64px)]">
        {/* 고치는 대로 바뀌는 미리보기 카드 */}
        <div className="ed-card relative overflow-hidden rounded-hero p-4 ring-1 ring-white/[0.08]" style={{ background: `linear-gradient(135deg, ${d.cover.c[1]}, #121212 85%)` }}>
          <span aria-hidden className="absolute -right-12 -top-16 size-44 rounded-full opacity-60 transition-colors duration-500" style={{ background: d.cover.c[0] }} />
          <div className="relative flex items-center gap-3.5">
            <span key={d.cover.e + d.cover.c.join() + (d.cover.img ? 1 : 0)} className="ed-pop"><AppIcon w={draftWork} size={68} /></span>
            <span className="min-w-0 flex-1"><small className="flex items-center gap-1 text-[11.5px] font-bold text-white/60"><StudioLogo S={S} size={16} />{S.name} · {catL(d.cat)}</small>
              <b className="block truncate text-[20px] font-black text-white">{d.title || '이름 없는 작품'}</b>
              <span className="line-clamp-1 text-[12.5px] text-white/65">{d.desc.split('\n')[0] || '소개 한 줄이 여기 보여요'}</span></span>
            <span className="shrink-0 rounded-ctl bg-white px-3 py-1.5 text-[12.5px] font-extrabold text-[#121212]">{d.price ? d.price + ' D-ot' : '받기'}</span>
          </div>
        </div>
        <Stepper step={step} setStep={setStep} done={[checks[0][1], checks[1][1], checks[2][1] && checks[3][1], false]} free={!!id} />
      </div>

      <div key={step} className="ed-step px-5 pt-4">
        {step === 0 && <StepSource d={d} up={up} old={old} size={size} onPreview={preview} />}
        {step === 1 && <StepLook d={d} up={up} />}
        {step === 2 && <StepInfo d={d} up={up} />}
        {step === 3 && (
          <div className="flex flex-col gap-4">
            <Card t="공개 전에 확인해요">
              <div className="flex flex-col gap-1.5">{checks.map(([t, ok, s]) => (
                <button key={t} type="button" onClick={() => setStep(s)} className="press-soft flex items-center gap-2.5 rounded-btn px-1 py-1.5 text-left">
                  <span className={cx('grid size-6 place-items-center rounded-ctl', ok ? 'bg-[#29C27F]/25 text-[#7CF0B5]' : 'bg-[#FFC46B]/20 text-[#FFC46B]')}>{ok ? <Check size={14} strokeWidth={3} /> : <TriangleAlert size={13} />}</span>
                  <span className="flex-1 text-[14.5px] font-semibold text-white">{t}</span>{!ok && <span className="text-[12px] font-bold text-[#FFC46B]">채우기<ChevronRight size={13} className="inline" /></span>}
                </button>))}</div>
            </Card>
            <Card t="미리 실행해 보기" sub="크루가 열었을 때와 똑같은 상자에서 돌아가요">
              <GlassButton material="tinted" size="lg" className="w-full rounded-btn bg-[#164E63] !text-[#A5F3FC]" icon={<Play />} iconPosition="start" disabled={!okSrc} onClick={preview}>미리 실행</GlassButton>
            </Card>
            {id && <Card t="업데이트 노트" sub="적으면 버전이 올라가고, 스토어 '새로운 소식'에 나와요 (안 적으면 조용히 고쳐요)">
              <input value={d.note || ''} onChange={e => up({ note: e.target.value.slice(0, 200) })} placeholder={'v' + ((+(old?.ver || 1)) + 1) + ' · 예: 새 스테이지 3개 추가'} className="h-12 w-full rounded-btn bg-black/30 px-4 text-[15.5px] text-white outline-none ring-1 ring-white/10 placeholder:text-white/35 focus:ring-2 focus:ring-pink/60" />
            </Card>}
            <div className="mt-1">
              <GlassSlideToConfirm className="w-full" size="lg" fillClassName="bg-[#EC4899] text-white" pendingLabel={id ? '업데이트하는 중' : '올리는 중'} successLabel={id ? '업데이트했어요' : '공개했어요'} errorLabel="올리지 못했어요 · 다시 밀어 주세요"
                onConfirm={async () => { if (!ready) { setStep(checks[0][1] ? 2 : 0); throw new Error('not ready') } await publish() }}>{ready ? (id ? '밀어서 업데이트' : '밀어서 스토어에 공개') : '빈칸을 먼저 채워 주세요'}</GlassSlideToConfirm>
            </div>
            {id && <button type="button" onClick={() => setAsk(true)} className="press mt-4 flex items-center justify-center gap-1.5 rounded-btn py-3 text-[14px] font-bold text-[#FF9AA8]"><Trash2 size={15} />이 작품 내리기</button>}
          </div>
        )}
      </div>

      {/* 아래 이동 막대 */}
      {step < 3 && <div className="ed-nav sticky bottom-0 z-10 mt-6 flex gap-2.5 bg-gradient-to-t from-[#121212] via-[#121212]/95 to-transparent px-5 pb-[calc(var(--sab)+14px)] pt-6">
        {step > 0 && <GlassButton material="tinted" size="lg" className="rounded-btn bg-navy !text-ice" onClick={() => setStep(step - 1)}>이전</GlassButton>}
        <GlassButton material="tinted" size="lg" className="flex-1 rounded-btn bg-pink !text-white shadow-[0_12px_26px_-12px_rgba(236,72,153,.9)]" onClick={() => setStep(step + 1)}>다음 · {STEPS[step + 1]}</GlassButton>
      </div>}
      {step === 3 && <div className="h-[calc(var(--sab)+60px)]" />}

      <GlassDialog open={ask} onOpenChange={setAsk} alert>
        <GlassDialogContent>
          <GlassDialogTitle>"{old?.title}"을(를) 내릴까요?</GlassDialogTitle>
          <GlassDialogDescription>스토어에서 사라지고 리뷰 · 피드백도 함께 지워져요. 되돌릴 수 없어요.</GlassDialogDescription>
          <GlassDialogFooter>
            <GlassDialogClose action={() => sinkDialog()}>그대로 둘게요</GlassDialogClose>
            <GlassDialogClose variant="solid" className="!bg-[#E11D48] !text-white" action={async () => { await sinkDialog(260); await space.workDel(id!); nav.pop() }}>내리기</GlassDialogClose>
          </GlassDialogFooter>
        </GlassDialogContent>
      </GlassDialog>
    </div>
  )
}

/* ── 단계 표시: 고른 단계 뒤로 알이 미끄러져요 ── */
function Stepper({ step, setStep, done, free }: { step: number; setStep: (n: number) => void; done: boolean[]; free: boolean }) {
  const row = useRef<HTMLDivElement>(null), pill = useRef<HTMLSpanElement>(null), last = useRef<{ x: number; w: number } | null>(null)
  useLayoutEffect(() => {
    const r = row.current, p = pill.current; if (!r || !p) return
    const el = r.children[step + 1] as HTMLElement; if (!el) return
    const to = { x: el.offsetLeft, w: el.offsetWidth }, from = last.current
    p.style.width = to.w + 'px'; p.style.transform = `translate3d(${to.x}px,0,0)`
    if (from && from.x !== to.x && p.animate) {
      const L = Math.min(from.x, to.x), R = Math.max(from.x + from.w, to.x + to.w)
      p.animate([{ transform: `translate3d(${from.x}px,0,0)`, width: from.w + 'px' }, { transform: `translate3d(${L}px,0,0)`, width: (R - L) + 'px', offset: .45 }, { transform: `translate3d(${to.x}px,0,0)`, width: to.w + 'px' }], { duration: 440, easing: 'cubic-bezier(.3,1.15,.4,1)' })
    }
    last.current = to
  }, [step])
  return (
    <div ref={row} role="tablist" aria-label="단계" className="relative mt-4 grid grid-cols-4 gap-1 rounded-btn bg-[#1F2937]/80 p-1 ring-1 ring-white/[0.06]">
      <span ref={pill} aria-hidden className="pointer-events-none absolute left-0 top-1 h-[calc(100%-8px)] rounded-ctl bg-pink shadow-[0_8px_20px_-8px_rgba(236,72,153,.9)]" />
      {STEPS.map((t, i) => (
        <button key={t} type="button" role="tab" aria-selected={i === step} onClick={() => setStep(i)} className={cx('relative z-[1] flex h-10 items-center justify-center gap-1 rounded-ctl text-[13.5px] font-extrabold transition-colors duration-300', i === step ? 'text-white' : 'text-mist')}>
          {done[i] && i !== step ? <Check size={13} strokeWidth={3} className="text-[#7CF0B5]" /> : <span className={cx('text-[11px] font-black', i === step ? 'opacity-80' : 'opacity-50')}>{i + 1}</span>}{t}
        </button>
      ))}
      <span className="hidden">{free ? 1 : 0}</span>
    </div>
  )
}

function Card({ t, sub, children, right }: { t: string; sub?: string; children: ReactNode; right?: ReactNode }) {
  return (
    <section className="rise rounded-card bg-[#1F2937]/75 p-4 ring-1 ring-white/[0.06]">
      <div className="mb-3 flex items-start justify-between gap-2"><div><h3 className="text-[16px] font-extrabold text-white">{t}</h3>{sub && <p className="mt-0.5 text-[12.5px] leading-snug text-mist">{sub}</p>}</div>{right}</div>
      {children}
    </section>
  )
}

/* ── ① 올리기 ── */
function StepSource({ d, up, old, size, onPreview }: { d: Draft; up: (p: Partial<Draft>) => void; old?: Work; size: number; onPreview: () => void }) {
  const file = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const pct = Math.min(100, size / ST_MAX * 100)
  const lines = useMemo(() => d.code ? d.code.split('\n').length : 0, [d.code])
  const pick = async (f?: File | null) => { if (!f) return; if (f.size > ST_MAX) { alertSoft('파일이 너무 커요 (최대 15MB)'); return } setBusy(true); const t = await f.text(); setBusy(false); up({ code: t, kind: 'code', title: d.title || f.name.replace(/\.(html?|txt|js)$/i, '').slice(0, 40) }) }
  const paste = async () => { try { const t = await navigator.clipboard.readText(); if (t) up({ code: t }) } catch { } }
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-2.5">
        {([['code', '코드', 'HTML 붙여넣기 · 파일', CodeXml], ['link', '링크', '이미 있는 사이트', Link2]] as const).map(([k, t, s, I]) => (
          <button key={k} type="button" onClick={() => up({ kind: k })} className={cx('press relative flex flex-col items-start gap-2 overflow-hidden rounded-card p-4 text-left ring-1 transition-colors duration-300', d.kind === k ? 'bg-[#EC4899]/15 ring-[#EC4899]' : 'bg-[#1F2937]/75 ring-white/[0.06]')}>
            <span className={cx('grid size-10 place-items-center rounded-btn transition-colors duration-300', d.kind === k ? 'bg-pink text-white' : 'bg-white/[0.08] text-mist')}><I size={20} /></span>
            <b className="text-[16px] font-extrabold text-white">{t}</b><small className="-mt-1.5 text-[12px] text-mist">{s}</small>
            {d.kind === k && <Check size={16} strokeWidth={3} className="ed-pop absolute right-3 top-3 text-[#F9A8D4]" />}
          </button>
        ))}
      </div>
      {d.kind === 'code' ? (
        d.code == null ? (
          <Card t="지금 올라가 있는 코드" sub={'v' + (old?.ver || 1) + ' · ' + (bytes(old?.size) || '크기 모름') + ' · 그대로 두면 코드는 안 바뀌어요'}>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={onPreview} className="press flex h-11 items-center justify-center gap-1.5 rounded-btn bg-white/[0.07] text-[13.5px] font-bold text-white"><Play size={15} />미리 실행</button>
              <button type="button" onClick={async () => { if (!old) return; const c = await act.code(old.id); up({ code: c || '' }) }} className="press flex h-11 items-center justify-center gap-1.5 rounded-btn bg-[#EC4899]/20 text-[13.5px] font-bold text-[#F9A8D4]"><CodeXml size={15} />코드 바꾸기</button>
            </div>
          </Card>
        ) : (
          <Card t="코드" sub="HTML 한 파일(스타일 · 스크립트 포함)을 넣어요. 저장은 기기마다 따로 돼요." right={<span className="flex gap-1.5">
            <IconBtn label="붙여넣기" onClick={paste}><ClipboardPaste size={16} /></IconBtn>
            <IconBtn label="파일 고르기" onClick={() => file.current?.click()}><FileUp size={16} /></IconBtn></span>}>
            <input ref={file} type="file" accept=".html,.htm,.txt,.js,text/html" className="hidden" onChange={e => pick(e.target.files && e.target.files[0])} />
            <div className="relative">
              <textarea value={d.code || ''} onChange={e => up({ code: e.target.value })} spellCheck={false} autoCapitalize="off" autoCorrect="off" placeholder={'<!doctype html>\n<html> … </html>'}
                className="h-56 w-full resize-y rounded-btn bg-black/40 p-3.5 font-mono text-[12.5px] leading-[1.55] text-[#E2E8F0] outline-none ring-1 ring-white/10 placeholder:text-white/25 focus:ring-2 focus:ring-pink/60" />
              {busy && <span className="absolute inset-0 grid place-items-center rounded-btn bg-black/50 text-[13px] font-bold text-white">파일 읽는 중…</span>}
            </div>
            <div className="mt-2.5 flex items-center gap-2.5">
              <span className="h-1.5 flex-1 overflow-hidden rounded-tag bg-white/10"><span className="block h-full rounded-tag transition-[width,background] duration-500" style={{ width: Math.max(pct, size ? 2 : 0) + '%', background: pct > 90 ? '#FB7185' : 'linear-gradient(90deg,#EC4899,#22D3EE)' }} /></span>
              <small className="shrink-0 text-[11.5px] font-bold tabular-nums text-mist">{lines}줄 · {bytes(size) || '0KB'} / 15MB</small>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => up({ code: SAMPLE, title: d.title || '10초 탭 챌린지' })} className="press flex h-11 items-center justify-center gap-1.5 rounded-btn bg-white/[0.07] text-[13.5px] font-bold text-white"><Sparkles size={15} />예시 코드</button>
              <button type="button" disabled={(d.code || '').trim().length < 20} onClick={onPreview} className="press flex h-11 items-center justify-center gap-1.5 rounded-btn bg-[#164E63] text-[13.5px] font-bold text-[#A5F3FC] disabled:opacity-40"><Play size={15} />미리 실행</button>
            </div>
          </Card>
        )
      ) : (
        <Card t="사이트 주소" sub="https:// 로 시작하는 주소. 앱 안에서 열리고, 막힌 사이트는 바로 가기 버튼이 나와요.">
          <div className="relative">
            <input value={d.url} onChange={e => up({ url: e.target.value.trim() })} inputMode="url" autoCapitalize="off" placeholder="https://" className="h-12 w-full rounded-btn bg-black/30 pl-4 pr-11 text-[15.5px] text-white outline-none ring-1 ring-white/10 placeholder:text-white/30 focus:ring-2 focus:ring-pink/60" />
            {d.url && <span className={cx('ed-pop absolute right-3 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded-ctl', /^https:\/\/\S+\.\S+/i.test(d.url) ? 'bg-[#29C27F]/25 text-[#7CF0B5]' : 'bg-[#FB7185]/20 text-[#FDA4AF]')}>{/^https:\/\/\S+\.\S+/i.test(d.url) ? <Check size={14} strokeWidth={3} /> : <X size={14} strokeWidth={3} />}</span>}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button type="button" disabled={!/^https:\/\//i.test(d.url)} onClick={() => window.open(d.url, '_blank', 'noopener')} className="press flex h-11 items-center justify-center gap-1.5 rounded-btn bg-white/[0.07] text-[13.5px] font-bold text-white disabled:opacity-40"><ExternalLink size={15} />새 창</button>
            <button type="button" disabled={!/^https:\/\/\S+\.\S+/i.test(d.url)} onClick={onPreview} className="press flex h-11 items-center justify-center gap-1.5 rounded-btn bg-[#164E63] text-[13.5px] font-bold text-[#A5F3FC] disabled:opacity-40"><Play size={15} />앱 안에서</button>
          </div>
        </Card>
      )}
    </div>
  )
}
function alertSoft(t: string) { import('@/lib/store').then(m => m.toast(t, 'err')) }
function IconBtn({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return <button type="button" aria-label={label} title={label} onClick={onClick} className="press grid size-9 place-items-center rounded-ctl bg-white/[0.08] text-white">{children}</button>
}

/* ── ② 꾸미기 ── */
const shrink = (f: File, max: number, q = 0.82) => new Promise<string>((res, rej) => { const img = new Image(); img.onload = () => { const k = Math.min(1, max / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(img.src); res(c.toDataURL('image/jpeg', q)) }; img.onerror = rej; img.src = URL.createObjectURL(f) })
function StepLook({ d, up }: { d: Draft; up: (p: Partial<Draft>) => void }) {
  const [tab, setTab] = useState<'gly' | 'emo'>(GLY[d.cover.e as keyof typeof GLY] || !d.cover.e ? 'gly' : 'emo')
  const icon = useRef<HTMLInputElement>(null), shots = useRef<HTMLInputElement>(null)
  const setCover = (p: Partial<Draft['cover']>) => up({ cover: { ...d.cover, ...p } })
  return (
    <div className="flex flex-col gap-4">
      <Card t="아이콘 그림" right={<div className="flex rounded-ctl bg-black/30 p-0.5 text-[12.5px] font-bold">{([['gly', '그림'], ['emo', '이모지']] as const).map(([k, t]) => <button key={k} type="button" onClick={() => setTab(k)} className={cx('rounded-[8px] px-3 py-1.5 transition-colors', tab === k ? 'bg-pink text-white' : 'text-mist')}>{t}</button>)}</div>}>
        <div className="grid grid-cols-7 gap-1.5">
          {(tab === 'gly' ? Object.keys(GLY) : EMOJI).map(e => (
            <button key={e} type="button" aria-label={e} onClick={() => setCover({ e, img: null })} className={cx('press grid aspect-square place-items-center rounded-ctl text-[22px] transition-colors', d.cover.e === e && !d.cover.img ? 'bg-[#EC4899]/25 ring-2 ring-pink' : 'bg-white/[0.05]')}><Gly e={e} /></button>
          ))}
        </div>
        <div className="mt-3 flex gap-2">
          <button type="button" onClick={() => icon.current?.click()} className="press flex h-10 flex-1 items-center justify-center gap-1.5 rounded-btn bg-white/[0.07] text-[13px] font-bold text-white"><ImagePlus size={15} />사진으로 아이콘</button>
          {d.cover.img && <button type="button" onClick={() => setCover({ img: null })} className="press flex h-10 items-center gap-1 rounded-btn bg-white/[0.07] px-3 text-[13px] font-bold text-[#FDA4AF]"><X size={14} />사진 빼기</button>}
        </div>
        <input ref={icon} type="file" accept="image/*" className="hidden" onChange={async e => { const f = e.target.files && e.target.files[0]; if (f) setCover({ img: await shrink(f, 256, 0.86) }) }} />
      </Card>
      <Card t="색" sub="위는 밝은 빛, 아래는 바탕이에요">
        <div className="grid grid-cols-5 gap-2">
          {PAL.map(c => { const on = c[0] === d.cover.c[0] && c[1] === d.cover.c[1]; return (
            <button key={c.join()} type="button" aria-label={'색 ' + c.join(' ')} onClick={() => setCover({ c })} className={cx('press relative aspect-square overflow-hidden rounded-btn transition-shadow', on && 'ring-2 ring-white ring-offset-2 ring-offset-[#1F2937]')} style={{ background: c[1] }}>
              <span className="absolute -left-1/4 -top-1/2 h-[110%] w-[120%] rounded-full" style={{ background: c[0] }} />{on && <Check size={16} strokeWidth={3} className="ed-pop absolute inset-0 m-auto text-white drop-shadow" />}
            </button>) })}
        </div>
        <div className="mt-3 flex items-center gap-3 text-[13px] font-semibold text-mist">
          {([0, 1] as const).map(i => <label key={i} className="flex items-center gap-2">{i ? '바탕' : '빛'}<input type="color" value={d.cover.c[i]} onChange={e => { const c = [...d.cover.c] as [string, string]; c[i] = e.target.value; setCover({ c }) }} className="h-8 w-10 cursor-pointer rounded-ctl border-0 bg-transparent p-0" /></label>)}
        </div>
      </Card>
      <Card t="스크린샷" sub="최대 4장 · 스토어 작품 화면에 크게 나와요" right={<span className="text-[12px] font-bold text-mist">{d.shots.length}/4</span>}>
        <div className="no-bar -mx-1 flex gap-2 overflow-x-auto px-1">
          {d.shots.map((s, i) => (
            <span key={i} className="rise relative h-36 w-[84px] shrink-0 overflow-hidden rounded-btn ring-1 ring-white/10"><img src={s} alt={'스크린샷 ' + (i + 1)} className="size-full object-cover" />
              <button type="button" aria-label="빼기" onClick={() => up({ shots: d.shots.filter((_, j) => j !== i) })} className="press absolute right-1 top-1 grid size-6 place-items-center rounded-[8px] bg-black/60 text-white"><X size={13} /></button></span>
          ))}
          {d.shots.length < 4 && <button type="button" onClick={() => shots.current?.click()} className="press grid h-36 w-[84px] shrink-0 place-items-center rounded-btn border border-dashed border-white/20 text-mist"><Plus size={22} /></button>}
        </div>
        <input ref={shots} type="file" accept="image/*" multiple className="hidden" onChange={async e => { const F = [...(e.target.files || [])].slice(0, 4 - d.shots.length); const L = await Promise.all(F.map(f => shrink(f, 720, 0.72).catch(() => ''))); up({ shots: [...d.shots, ...L.filter(x => x && x.length < 260000)].slice(0, 4) }); e.target.value = '' }} />
      </Card>
    </div>
  )
}

/* ── ③ 소개 ── */
function StepInfo({ d, up }: { d: Draft; up: (p: Partial<Draft>) => void }) {
  const [tag, setTag] = useState('')
  const addTag = () => { const t = tag.replace(/^#/, '').trim().slice(0, 12); if (t && !d.tags.includes(t) && d.tags.length < 6) up({ tags: [...d.tags, t] }); setTag('') }
  return (
    <div className="flex flex-col gap-4">
      <Card t="이름">
        <div className="relative"><input value={d.title} onChange={e => up({ title: e.target.value.slice(0, 40) })} placeholder="예: 에임 연습장" className="h-12 w-full rounded-btn bg-black/30 px-4 pr-14 text-[17px] font-bold text-white outline-none ring-1 ring-white/10 placeholder:font-medium placeholder:text-white/30 focus:ring-2 focus:ring-pink/60" /><small className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[11px] font-bold tabular-nums text-mist">{d.title.length}/40</small></div>
      </Card>
      <Card t="소개" sub="첫 줄은 목록에 한 줄 소개로 나와요">
        <textarea value={d.desc} onChange={e => up({ desc: e.target.value.slice(0, 2000) })} rows={5} placeholder={'반응 속도와 트래킹을 연습해요.\n\n· 30초 모드\n· 최고 기록 저장'} className="w-full resize-none rounded-btn bg-black/30 p-3.5 text-[15px] leading-relaxed text-white outline-none ring-1 ring-white/10 placeholder:text-white/30 focus:ring-2 focus:ring-pink/60" />
      </Card>
      <Card t="분류">
        <div className="flex flex-wrap gap-2">{ST_CAT.filter(c => c[0] !== 'all').map(([k, l]) => (
          <button key={k} type="button" onClick={() => up({ cat: k })} className={cx('press h-10 rounded-btn px-4 text-[14px] font-bold ring-1 transition-colors duration-300', d.cat === k ? 'bg-pink text-white ring-pink' : 'bg-black/25 text-white/85 ring-white/10')}>{l}</button>))}</div>
      </Card>
      <Card t="태그" sub="최대 6개 · 스토어 분류 버튼과 검색에 쓰여요">
        <div className="flex flex-wrap gap-1.5">{d.tags.map(t => <button key={t} type="button" onClick={() => up({ tags: d.tags.filter(x => x !== t) })} className="ed-pop press flex h-8 items-center gap-1 rounded-ctl bg-[#22D3EE]/15 px-2.5 text-[13px] font-bold text-[#A5F3FC]">#{t}<X size={12} /></button>)}</div>
        {d.tags.length < 6 && <form onSubmit={e => { e.preventDefault(); addTag() }} className="mt-2 flex gap-2"><input value={tag} onChange={e => setTag(e.target.value)} placeholder="#레이싱" enterKeyHint="done" className="h-11 min-w-0 flex-1 rounded-btn bg-black/30 px-3.5 text-[15px] text-white outline-none ring-1 ring-white/10 placeholder:text-white/30 focus:ring-2 focus:ring-pink/60" /><button type="submit" className="press h-11 rounded-btn bg-white/[0.08] px-4 text-[14px] font-bold text-white">추가</button></form>}
      </Card>
      <Card t="가격" sub="D-ot은 DKO 안의 가상 화폐예요. 실제 결제는 없어요.">
        <div className="grid grid-cols-3 gap-2">{PRICES.map(p => (
          <button key={p} type="button" onClick={() => up({ price: p })} className={cx('press h-11 rounded-btn text-[14px] font-extrabold ring-1 transition-colors duration-300', d.price === p ? 'bg-pink text-white ring-pink' : 'bg-black/25 text-white/85 ring-white/10')}>{p ? p + ' D-ot' : '무료'}</button>))}</div>
        <label className="mt-3 flex items-center gap-2 text-[13px] font-semibold text-mist">직접 적기<input type="number" inputMode="numeric" min={0} max={5000} value={d.price || ''} onChange={e => up({ price: Math.max(0, Math.min(5000, Math.round(+e.target.value || 0))) })} placeholder="0" className="h-10 w-28 rounded-ctl bg-black/30 px-3 text-[15px] font-bold text-white outline-none ring-1 ring-white/10 focus:ring-2 focus:ring-pink/60" />D-ot</label>
      </Card>
      <Card t="리믹스 허용">
        <Switch label="다른 크루가 이 작품을 바탕으로 새로 만들 수 있어요" checked={d.remix} color="#EC4899" onChange={v => up({ remix: v })} />
      </Card>
    </div>
  )
}

/* ── 다 올렸어요 ── */
function Done({ S, id, edit, title }: { S: Studio; id: string; edit: boolean; title: string }) {
  const works = useStore(s => s.works)
  const nav = useNav()
  const w = works.find(x => x.id === id)
  return (
    <div className="grid h-full place-items-center overflow-y-auto px-6 py-[calc(var(--sat)+40px)]">
      <div className="flex w-full max-w-[400px] flex-col items-center text-center">
        <span className="ed-done relative"><span className="ed-ring" />{w ? <AppIcon w={w} size={112} /> : <span className="grid size-28 place-items-center rounded-[26px] bg-pink"><Check size={50} /></span>}</span>
        <h1 className="rise mt-7 text-[28px] font-black tracking-[-0.03em] text-white" style={{ '--d': '200ms' } as CSSProperties}>{edit ? '업데이트했어요' : '공개했어요!'}</h1>
        <p className="rise mt-2 text-[15px] leading-relaxed text-mist" style={{ '--d': '280ms' } as CSSProperties}>"{title}"이(가) THRE3RIC STORE에 {edit ? '새 모습으로 바뀌었어요' : '올라갔어요'}.<br />크루가 바로 열 수 있어요.</p>
        <div className="rise mt-7 flex w-full flex-col gap-2.5" style={{ '--d': '360ms' } as CSSProperties}>
          <a href={STORE_URL + '#/app/' + id} target="_blank" rel="noopener" className="press flex h-12 items-center justify-center gap-2 rounded-btn bg-pink text-[15px] font-extrabold text-white shadow-[0_12px_26px_-12px_rgba(236,72,153,.9)]"><ExternalLink size={17} />스토어에서 보기</a>
          <button type="button" onClick={() => { nav.pop(); nav.setTab('road') }} className="press flex h-12 items-center justify-center gap-2 rounded-btn bg-[#164E63] text-[15px] font-bold text-[#A5F3FC]"><MapIc size={17} />다음 계획을 로드맵에</button>
          <button type="button" onClick={() => nav.pop()} className="press h-12 rounded-btn bg-navy text-[15px] font-bold text-ice">닫기</button>
        </div>
        <span className="hidden">{S.id}</span>
      </div>
    </div>
  )
}
