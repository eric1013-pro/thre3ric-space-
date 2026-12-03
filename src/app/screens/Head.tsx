// 탭 위 큰 제목 + 스튜디오 바꾸기(스쿼클 메뉴)
import { type ReactNode } from 'react'
import { Check, Plus, LogOut, ChevronLeft } from 'lucide-react'
import { GlassButton } from '@/components/liquid-glass'
import { inDko, toDko } from '@/lib/bridge'
import { logout, useStore } from '@/lib/store'
import { canEdit, type Studio } from '@/lib/core'
import { SqHead, SqItem, SqMenu, SqSep } from '../SqMenu'
import { StudioLogo } from '../ui'
import { useNav } from '../nav'

export default function Head({ title, sub, S }: { title: ReactNode; sub?: ReactNode; S: Studio }) {
  const studios = useStore(s => s.studios), uid = useStore(s => s.uid), me = useStore(s => s.me)
  const nav = useNav()
  const mine = studios.filter(x => canEdit(uid, false, x))
  return (
    <header className="relative z-10 flex items-end justify-between gap-3 px-5 pb-4 pt-[calc(var(--sat)+22px)]">
      <div className="head-in min-w-0">
        {inDko() && <GlassButton material="tinted" size="sm" className="mb-2.5 rounded-ctl bg-pink !pl-2 !pr-3 !text-white shadow-[0_6px_16px_-6px_rgba(236,72,153,.9)]" icon={<ChevronLeft />} iconPosition="start" onClick={toDko} pull={false}>DKO</GlassButton>}
        {sub && <p className="mb-0.5 truncate text-[12.5px] font-bold tracking-[0.04em] text-mist">{sub}</p>}
        <h1 className="truncate text-[34px] font-black leading-[1.12] tracking-[-0.03em] text-white">{title}</h1>
      </div>
      <div className="shrink-0 pb-1">
        <SqMenu label="스튜디오 바꾸기" icon={<StudioLogo S={S} size={28} />} width={262}>
          <SqHead><b className="block text-[15px] font-extrabold">{(me && me.nick) || '크루'}</b><span className="text-[12px] text-mist">내 스튜디오 {mine.length}곳</span></SqHead>
          <SqSep />
          {mine.map((x, i) => (
            <SqItem key={x.id} i={i} onSelect={() => nav.setSid(x.id)}><StudioLogo S={x} size={22} /><span className="min-w-0 flex-1 truncate">{x.name}</span>{x.id === S.id && <Check className="text-pink" />}</SqItem>
          ))}
          <SqSep />
          <SqItem i={mine.length} onSelect={() => { nav.setTab('studio'); setTimeout(() => window.dispatchEvent(new Event('s3-new-studio')), 60) }}><Plus />새 스튜디오 열기</SqItem>
          {inDko() ? <SqItem i={mine.length + 1} onSelect={() => toDko()}><ChevronLeft />DKO로 돌아가기</SqItem> : <SqItem i={mine.length + 1} danger onSelect={() => logout()}><LogOut />로그아웃</SqItem>}
        </SqMenu>
      </div>
    </header>
  )
}
