// 로그인: DKO와 같은 아이디 · 비밀번호
import { useState } from 'react'
import { GlassButton, GlassCard } from '@/components/liquid-glass'
import { Wordmark, SpaceAppIcon, SPACE_ACCENT } from '@/brand/Wordmark'
import { login } from '@/lib/store'

export default function Login() {
  const [id, setId] = useState(''); const [pw, setPw] = useState(''); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false)
  const go = async () => { if (busy) return; setErr(''); setBusy(true); try { await login(id, pw) } catch (e: any) { setErr((e && e.message) || '로그인하지 못했어요.') } setBusy(false) }
  return (
    <div className="fixed inset-0 overflow-y-auto bg-abyss">
      {/* 유리가 굴절할 평평한 면들 */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-24 top-[14%] h-40 w-[130%] rounded-full bg-[#1F2937]" />
        <div className="absolute -right-20 top-[30%] h-32 w-[90%] rounded-full bg-[#334155]" />
        <div className="absolute -left-10 top-[44%] h-28 w-[70%] rounded-full bg-[#EC4899]" />
        <div className="absolute right-[-30%] top-[56%] h-24 w-[80%] rounded-full bg-[#22D3EE]" />
      </div>
      <div className="relative mx-auto flex min-h-dvh max-w-[440px] flex-col justify-center gap-7 px-6 py-[calc(var(--sat)+40px)]">
        <div className="login-in flex flex-col items-center gap-5">
          <SpaceAppIcon size={76} />
          <Wordmark word="SPACE" accent={SPACE_ACCENT} height={26} />
        </div>
        <GlassCard className="login-in p-5 [animation-delay:.12s]" tint={0.7} blur={8}>
          <form onSubmit={e => { e.preventDefault(); go() }} className="flex flex-col gap-3">
            <p className="text-[15px] font-bold text-white">DKO 계정으로 로그인</p>
            <p className="-mt-1.5 text-[13px] leading-relaxed text-white/60">DKO 앱과 같은 아이디(오버워치 닉네임)와 비밀번호예요. 내 스튜디오 · 작품 · 로드맵이 그대로 이어져요.</p>
            <input value={id} onChange={e => setId(e.target.value)} autoComplete="username" placeholder="아이디" className="h-12 rounded-btn bg-black/30 px-4 text-[16px] text-white outline-none ring-1 ring-white/10 placeholder:text-white/35 focus:ring-2 focus:ring-ice/60" />
            <input value={pw} onChange={e => setPw(e.target.value)} type="password" autoComplete="current-password" placeholder="비밀번호" className="h-12 rounded-btn bg-black/30 px-4 text-[16px] text-white outline-none ring-1 ring-white/10 placeholder:text-white/35 focus:ring-2 focus:ring-ice/60" />
            {err && <p className="text-[13px] font-semibold text-[#FF9AA8]" role="alert">{err}</p>}
            <GlassButton type="submit" material="tinted" size="lg" className="mt-1 w-full rounded-btn bg-pink !text-white" disabled={busy || !id || !pw}>{busy ? '확인하는 중…' : '로그인'}</GlassButton>
          </form>
        </GlassCard>
        <p className="login-in text-center text-[12px] text-mist/70 [animation-delay:.2s]">계정이 없다면 DKO 앱에서 먼저 가입해 주세요.</p>
      </div>
    </div>
  )
}
