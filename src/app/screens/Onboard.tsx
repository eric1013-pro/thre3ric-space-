// 스튜디오가 아직 없을 때: 이름 · 상징 · 색만 고르면 바로 열려요
import { useState } from 'react'
import { GlassButton } from '@/components/liquid-glass'
import { space } from '@/lib/store'
import { SpaceAppIcon } from '@/brand/Wordmark'
import { StudioLogo } from '../ui'
import { useNav } from '../nav'
import { EMO, COLS } from './StudioTab'

export default function Onboard() {
  const nav = useNav()
  const [name, setName] = useState(''); const [emoji, setEmoji] = useState('🚀'); const [col, setCol] = useState<[string, string]>(COLS[0]); const [busy, setBusy] = useState(false)
  const go = async () => { if (busy) return; setBusy(true); const id = await space.studioSave({ name, emoji, col }); setBusy(false); if (id) nav.setSid(id) }
  return (
    <div className="fixed inset-0 overflow-y-auto bg-abyss">
      <span aria-hidden className="amb" />
      <div className="relative mx-auto flex min-h-dvh max-w-[460px] flex-col justify-center gap-6 px-6 py-[calc(var(--sat)+30px)]">
        <div className="login-in flex flex-col items-center gap-4 text-center">
          <SpaceAppIcon size={72} />
          <h1 className="text-[28px] font-black tracking-[-0.03em] text-white">내 스튜디오를 열어요</h1>
          <p className="text-[14.5px] leading-relaxed text-mist">게임 · 앱을 올리고, 로드맵을 발표하고,<br />크루의 피드백을 받는 나만의 공간이에요.</p>
        </div>
        <div className="login-in flex flex-col gap-4 rounded-hero bg-[#1F2937]/80 p-5 ring-1 ring-white/[0.07] [animation-delay:.1s]">
          <div className="flex items-center gap-3"><StudioLogo S={{ id: 'x', name, emoji, col }} size={56} /><input value={name} onChange={e => setName(e.target.value.slice(0, 24))} placeholder="스튜디오 이름" className="h-12 min-w-0 flex-1 rounded-btn bg-black/30 px-4 text-[17px] font-bold text-white outline-none ring-1 ring-white/10 placeholder:font-medium placeholder:text-white/35 focus:ring-2 focus:ring-pink/60" /></div>
          <div className="grid grid-cols-8 gap-1.5">{EMO.map(e => <button key={e} type="button" onClick={() => setEmoji(e)} className={'press grid aspect-square place-items-center rounded-ctl text-[20px] ' + (e === emoji ? 'bg-pink/25 ring-2 ring-pink' : 'bg-white/[0.05]')}>{e}</button>)}</div>
          <div className="flex flex-wrap gap-2">{COLS.map(c => <button key={c.join()} type="button" aria-label="색" onClick={() => setCol(c)} className={'press size-9 rounded-ctl ' + (c === col ? 'ring-2 ring-white ring-offset-2 ring-offset-[#1F2937]' : '')} style={{ background: `linear-gradient(135deg, ${c[0]} 50%, ${c[1]} 50%)` }} />)}</div>
          <GlassButton material="tinted" size="lg" className="rounded-btn bg-pink !text-white" disabled={busy || name.trim().length < 2} onClick={go}>{busy ? '여는 중…' : '스튜디오 열기'}</GlassButton>
        </div>
      </div>
    </div>
  )
}
