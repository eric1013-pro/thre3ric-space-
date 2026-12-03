// 피드백: 내 작품에 온 리뷰 · 제안 · 버그 · 칭찬을 한곳에서 — 답글 달고 반영 완료로 표시
import { useState, type CSSProperties } from 'react'
import { Check, CornerDownRight, RotateCcw, Send, Star } from 'lucide-react'
import { GlassSelect } from '@/components/liquid-glass/glass-select'
import { space, useStore } from '@/lib/store'
import { ago, type Comment, type Studio } from '@/lib/core'
import { AppIcon, BlueBack, SELECT_AZURE, cx } from '../ui'
import Head from './Head'

const T: Record<string, [string, string]> = { idea: ['제안', '#FFC46B'], bug: ['버그', '#FF8A9A'], love: ['칭찬', '#F9A8D4'], rv: ['리뷰', '#67E8F9'] }
const VIEW = [{ value: 'open', label: '처리할 것' }, { value: 'all', label: '전체' }, { value: 'bug', label: '버그' }, { value: 'idea', label: '제안' }, { value: 'love', label: '칭찬' }, { value: 'rv', label: '리뷰' }, { value: 'done', label: '반영 완료' }]

export default function Feedback({ S }: { S: Studio }) {
  const works = useStore(s => s.works), cms = useStore(s => s.cms), members = useStore(s => s.members), uid = useStore(s => s.uid)
  const [v, setV] = useState<string | null>('open')
  const W = works.filter(w => w.studio === S.id)
  const ids = new Set(W.map(w => w.id))
  const all = cms.filter(c => ids.has(c.w) && !c.re)
  const kind = (c: Comment) => c.fb || 'rv'
  const L = all.filter(c => v === 'all' ? true : v === 'open' ? (c.fb ? c.st !== 'done' : !cms.some(r => r.re === c.id && r.uid === uid)) && c.uid !== uid : v === 'done' ? c.st === 'done' : kind(c) === v)
    .sort((a, b) => Object.keys(b.ups || {}).length - Object.keys(a.ups || {}).length || b.at - a.at)
  const n = (k: string) => all.filter(c => kind(c) === k).length
  return (
    <>
      <Head title="피드백" sub={S.name + ' · ' + all.length + '개'} S={S} />
      <div className="no-bar flex gap-2 overflow-x-auto px-5">
        {(['bug', 'idea', 'love', 'rv'] as const).map((k, i) => (
          <button key={k} type="button" onClick={() => setV(k)} className={cx('press rise flex shrink-0 flex-col rounded-card px-4 py-3 text-left ring-1 transition-colors duration-300', v === k ? 'bg-white/[0.12] ring-white/25' : 'bg-[#1F2937]/75 ring-white/[0.05]')} style={{ '--d': i * 40 + 'ms' } as CSSProperties}>
            <b className="text-[22px] font-black tabular-nums" style={{ color: T[k][1] }}>{n(k)}</b><small className="text-[12px] font-bold text-mist">{T[k][0]}</small>
          </button>
        ))}
      </div>
      <div className="mt-5 flex items-center justify-between px-5"><span className="text-[14px] font-bold text-mist">{L.length}개</span><BlueBack><GlassSelect label="" value={v} onValueChange={setV} options={VIEW} className={SELECT_AZURE + ' !w-[9.5rem]'} /></BlueBack></div>
      <div className="mt-3 flex flex-col gap-2.5 px-5">
        {L.map((c, i) => <Item key={c.id} c={c} i={i} w={W.find(x => x.id === c.w)!} nick={(members[c.uid] || {}).nick || '크루원'} replies={cms.filter(r => r.re === c.id).sort((a, b) => a.at - b.at)} members={members} star={(W.find(x => x.id === c.w)?.stars || {})[c.uid]} />)}
        {!L.length && <p className="rounded-card bg-[#1F2937]/50 py-10 text-center text-[14px] leading-relaxed text-mist">{v === 'open' ? '처리할 피드백이 없어요. 깔끔해요!' : '여기엔 아직 없어요.'}</p>}
      </div>
    </>
  )
}

function Item({ c, w, nick, replies, members, star, i }: { c: Comment; w: any; nick: string; replies: Comment[]; members: Record<string, any>; star?: number; i: number }) {
  const [open, setOpen] = useState(false); const [t, setT] = useState(''); const [busy, setBusy] = useState(false)
  const k = c.fb || 'rv'; const done = c.st === 'done'
  return (
    <div className={cx('rise rounded-card p-3.5 ring-1 transition-colors duration-500', done ? 'bg-[#1F2937]/40 ring-[#29C27F]/25' : 'bg-[#1F2937]/80 ring-white/[0.05]')} style={{ '--d': i * 30 + 'ms' } as CSSProperties}>
      <div className="flex items-center gap-2">
        <span className="rounded-tag px-1.5 py-0.5 text-[11px] font-black" style={{ color: T[k][1], background: T[k][1] + '22' }}>{T[k][0]}</span>
        {star ? <span className="flex items-center gap-0.5 text-[11.5px] font-bold text-[#FFD36B]"><Star size={11} className="fill-current" />{star}</span> : null}
        <small className="min-w-0 flex-1 truncate text-[12px] text-mist">{nick} · {ago(c.at)}</small>
        {Object.keys(c.ups || {}).length > 0 && <small className="text-[11.5px] font-bold text-[#F9A8D4]">▲ {Object.keys(c.ups || {}).length}</small>}
      </div>
      <p className={cx('mt-1.5 whitespace-pre-wrap text-[14.5px] leading-relaxed', done ? 'text-white/55 line-through decoration-white/25' : 'text-white/90')}>{c.t}</p>
      <span className="mt-2 flex items-center gap-2"><AppIcon w={w} size={20} /><small className="truncate text-[12px] font-semibold text-mist">{w.title}</small></span>
      {replies.map(r => <p key={r.id} className="mt-2 flex gap-1.5 rounded-btn bg-black/25 px-3 py-2 text-[13.5px] leading-snug text-white/85"><CornerDownRight size={14} className="mt-0.5 shrink-0 text-[#F9A8D4]" /><span><b className="mr-1 text-[12px] text-[#F9A8D4]">{(members[r.uid] || {}).nick || '크루원'}</b>{r.t}</span></p>)}
      {open && <form onSubmit={async e => { e.preventDefault(); if (busy) return; setBusy(true); const ok = await space.reply(c, t); setBusy(false); if (ok) { setT(''); setOpen(false) } }} className="rise mt-2.5 flex gap-2">
        <input autoFocus value={t} onChange={e => setT(e.target.value.slice(0, 300))} placeholder="고마워요! 다음 버전에 넣을게요" className="h-11 min-w-0 flex-1 rounded-btn bg-black/30 px-3.5 text-[15px] text-white outline-none ring-1 ring-white/10 placeholder:text-white/30 focus:ring-2 focus:ring-pink/60" />
        <button type="submit" disabled={!t.trim() || busy} aria-label="보내기" className="press grid size-11 place-items-center rounded-btn bg-pink text-white disabled:opacity-40"><Send size={17} /></button>
      </form>}
      <div className="mt-2.5 flex gap-2">
        <button type="button" onClick={() => setOpen(o => !o)} className="press flex h-9 items-center gap-1.5 rounded-ctl bg-white/[0.07] px-3 text-[13px] font-bold text-white"><CornerDownRight size={14} />답글</button>
        {c.fb && <button type="button" onClick={() => { space.fbDone(c, !done); navigator.vibrate?.(done ? 6 : [6, 24, 10]) }} className={cx('press flex h-9 items-center gap-1.5 rounded-ctl px-3 text-[13px] font-bold transition-colors duration-300', done ? 'bg-white/[0.07] text-mist' : 'bg-[#29C27F]/20 text-[#7CF0B5]')}>{done ? <><RotateCcw size={14} />다시 열기</> : <><Check size={14} strokeWidth={3} />반영 완료</>}</button>}
      </div>
    </div>
  )
}
