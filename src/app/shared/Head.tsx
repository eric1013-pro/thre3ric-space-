// 탭 위 큰 제목 + 내 계정(프로필 사진 버튼 → 그 자리에서 메뉴로 늘어나요)
import { type ReactNode } from 'react'
import { logout, setTheme, useStore, type Theme } from '@/lib/store'
import { DKO_URL, inDko, openShop, toDko } from '@/lib/bridge'
import { Avatar, Btn, Coin, Dot, Seg, cx } from '../kit'
import { tcOf } from '@/lib/core'
import { TcChip } from './Wallet'
import { Bell } from './Notify'
import { Morph, MenuHead, MenuItem, MenuSep, useMorph } from '../morph'
import { Ic } from '../icons'
import { useNav } from '../nav'

export default function Head({ title, sub, right, className = '' }: { title: ReactNode; sub?: ReactNode; right?: ReactNode; className?: string }) {
  const world = useStore(s => s.world)
  return (
    <header className={cx('relative z-10 flex items-end justify-between gap-3 px-5 pb-4 pt-[calc(var(--sat)+20px)]', className)}>
      <div className="head-in min-w-0">
        {inDko() && <span className="mb-2.5 inline-flex"><Btn v="navy" size="sm" icon={<Ic n="chevL" s={16} w={2.3} />} onClick={toDko}>DKO</Btn></span>}
        {sub && <p className="mb-0.5 truncate text-[12.5px] font-bold uppercase tracking-[0.06em] text-tx2">{sub}</p>}
        <h1 className="truncate text-[34px] font-black leading-[1.12] tracking-[-0.035em] text-tx">{title}</h1>
      </div>
      <div className="flex shrink-0 items-center gap-2 pb-1">{right}{world === 'store' && !right && <TcChip />}<Bell /><Account /></div>
    </header>
  )
}

const THEMES: { value: Theme; label: ReactNode }[] = [{ value: 'dark', label: <><Ic n="moon" s={14} />다크</> }, { value: 'light', label: <><Ic n="sun" s={14} />라이트</> }, { value: 'system', label: <><Ic n="auto" s={14} />자동</> }]

export function Account() {
  const me = useStore(s => s.me), mode = useStore(s => s.mode), world = useStore(s => s.world), theme = useStore(s => s.theme), isAdmin = useStore(s => s.isAdmin), works = useStore(s => s.works)
  const nOg = isAdmin ? works.filter(w => w.orig && w.ogSt === 'wait').length : 0
  const nav = useNav()
  const m = useMorph()
  const nick = (me && me.nick) || '크루'
  return (
    <>
      <Btn v="navy" size="lg" square label="내 계정" mref={m.ref} className="!h-11 !w-11 !p-[4px]" onClick={() => m.open()} icon={<Avatar m={me} size={36} />} />
      <Morph m={m} place="anchor" width={280} dim={false} label="내 계정">
        <MenuHead>
          <div className="flex items-center gap-3"><Avatar m={me} size={46} />
            <div className="min-w-0"><b className="block truncate text-[17px] font-black text-tx">{nick}</b>
              <span className="flex items-center gap-2.5 text-[13px] font-bold text-tx2"><span className="flex items-center gap-1"><Coin size={14} />{tcOf(me).toLocaleString()} TC</span><span className="flex items-center gap-1"><Dot size={14} />{((me && me.coins) || 0).toLocaleString()}</span></span></div></div>
          {mode === 'demo' && <p className="mt-2 rounded-ctl bg-fill px-2.5 py-1.5 text-[11.5px] font-semibold text-tx2">예시 데이터로 둘러보는 중이에요</p>}
        </MenuHead>
        <div className="mi-row px-1.5 pb-1.5" style={{ ['--i' as string]: 0 }}><Seg size="sm" value={theme} onChange={setTheme} options={THEMES} /></div>
        <MenuSep />
        {world === 'store'
          ? <MenuItem i={1} icon="home" onSelect={() => nav.goSpace('home')}>홈 · 내 스튜디오</MenuItem>
          : <MenuItem i={1} icon="bag" onSelect={() => nav.goStore()}>STORE로</MenuItem>}
        <MenuItem i={2} icon="camera" onSelect={() => { nav.goSpace('home'); setTimeout(() => window.dispatchEvent(new Event('e3-pic')), 520) }}>프로필 사진 바꾸기</MenuItem>
        <MenuItem i={3} icon="coin" onSelect={openShop}>D-ot 충전</MenuItem>
        <MenuItem i={3} icon="info" onSelect={() => nav.push({ k: 'help' })}>도움말</MenuItem>
        {isAdmin && <MenuItem i={3} icon="ribbon" right={nOg ? <span className="rounded-[6px] bg-[#F5C04A] px-1.5 text-[11px] font-black text-[#3A2400]">{nOg}</span> : undefined} onSelect={() => nav.push({ k: 'review' })}>오리지널 심사</MenuItem>}
        <MenuSep />
        {inDko()
          ? <MenuItem i={4} icon="chevL" onSelect={toDko}>DKO로 돌아가기</MenuItem>
          : <MenuItem i={4} icon="external" onSelect={() => window.open(DKO_URL, '_blank')}>DKO 열기</MenuItem>}
        {mode !== 'demo' && !inDko() && <MenuItem i={5} icon="logout" danger onSelect={() => logout()}>로그아웃</MenuItem>}
      </Morph>
    </>
  )
}
