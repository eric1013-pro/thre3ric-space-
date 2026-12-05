// 공유: 한마디를 붙여 DKO 채팅방 · 커뮤니티로 보내거나, 다른 앱 · 링크로
// DKO 안에서 열었으면 내 채팅방 목록이 그대로 나오고 DKO가 대신 보내요(카드 모양 같음 · 누르면 이 화면이 열려요).
// DKO 밖이면 메인 채팅으로 바로 보내요.
import { useEffect, useState, type ReactNode } from 'react'
import { act, toast } from '@/lib/store'
import { dkoRooms, dkoShare, dkoWrite, inDko, type Room, type ShareIt } from '@/lib/bridge'
import { FIELD, SheetHead, cx, vib } from '../kit'
import { Morph, useMorphClose, type MorphCtl } from '../morph'
import { Ic } from '../icons'

const MAIN: Room = { id: 'all', name: 'DKO 메인 채팅', sub: '크루 모두' }

export default function ShareSheet({ m, it, url, head }: { m: MorphCtl; it: ShareIt; url: string; head: ReactNode }) {
  return <Morph m={m} place="sheet" width={460} label="공유하기"><Body it={it} url={url} head={head} open={m.isOpen} /></Morph>
}

function Body({ it, url, head, open }: { it: ShareIt; url: string; head: ReactNode; open: boolean }) {
  const close = useMorphClose()
  const [note, setNote] = useState('')
  const [rooms, setRooms] = useState<Room[] | null>(null)
  const [st, setSt] = useState<Record<string, 'go' | 'ok'>>({})
  useEffect(() => { if (!open) return; setNote(''); setSt({}); if (inDko()) { setRooms(null); dkoRooms().then(L => setRooms(L && L.length ? L : [MAIN])) } else setRooms([MAIN]) }, [open])
  const send = async (r: Room) => {
    if (st[r.id]) return
    setSt(s => ({ ...s, [r.id]: 'go' })); vib(8)
    const ok = inDko() ? await dkoShare(r.id, it, note) : await act.shareChat(it, note, r.id)
    setSt(s => { const n = { ...s }; if (ok) n[r.id] = 'ok'; else delete n[r.id]; return n })
    if (ok) { vib([6, 30, 10]); toast(r.name + '에 보냈어요', 'ok') }
  }
  const text = it.t + (it.s ? ' · ' + it.s : '') + '\n' + url
  const other = async () => { try { if (navigator.share) { await navigator.share({ title: it.t, text: (note ? note + '\n' : '') + it.t, url }); return } await navigator.clipboard.writeText((note ? note + '\n' : '') + text); toast('내용을 복사했어요', 'ok') } catch { } }
  const copy = async () => { try { await navigator.clipboard.writeText(url); toast('링크를 복사했어요', 'ok') } catch { toast(url) } }
  return (
    <div>
      <SheetHead title="공유하기" sub={it.t} icon={head} />
      <div className="relative">
        <input value={note} onChange={e => setNote(e.target.value.slice(0, 200))} placeholder="같이 보낼 한마디 (선택)" enterKeyHint="send" className={FIELD + ' h-12 pr-14'} />
        {note && <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[11px] font-bold tabular-nums text-tx3">{note.length}/200</span>}
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {inDko() && <Quick ic="edit" t="커뮤니티에 글로" onClick={() => { close(); setTimeout(() => dkoWrite(it, note), 300) }} />}
        <Quick ic="share" t="다른 앱으로" onClick={other} />
        <Quick ic="link" t="링크 복사" onClick={copy} />
      </div>
      <p className="mb-1.5 mt-4 flex items-center gap-1.5 text-[12.5px] font-extrabold text-tx2"><Ic n="chat" s={14} />DKO 채팅방으로 보내기</p>
      <div className="no-bar -mx-1 flex max-h-[min(38vh,300px)] flex-col overflow-y-auto px-1">
        {!rooms ? [0, 1, 2].map(i => <div key={i} className="skel my-1 h-12 rounded-btn" />) : rooms.map((r, i) => (
          <div key={r.id} className="rise flex items-center gap-3 py-1.5" style={{ ['--d' as string]: i * 30 + 'ms' }}>
            <span className={cx('grid size-10 shrink-0 place-items-center rounded-btn text-[11px] font-black', r.id === 'all' ? 'btn-acc text-white' : 'bg-fill text-tx')}>{r.id === 'all' ? 'DKO' : <Ic n="chat" s={18} />}</span>
            <span className="min-w-0 flex-1"><b className="block truncate text-[14.5px] font-bold text-tx">{r.name}</b>{r.sub && <small className="block truncate text-[12px] text-tx2">{r.sub}</small>}</span>
            <button type="button" disabled={!!st[r.id]} onClick={() => send(r)} className={cx('btn sm', st[r.id] === 'ok' ? 'bg-ok/15 text-ok' : 'btn-acc')}>
              {st[r.id] === 'ok' ? <><Ic n="check" s={14} w={3} className="ok-pop" />보냄</> : st[r.id] === 'go' ? '보내는 중' : <><Ic n="send" s={14} />보내기</>}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
function Quick({ ic, t, onClick }: { ic: string; t: string; onClick: () => void }) {
  return <button type="button" onClick={onClick} className="press flex flex-col items-center gap-1.5 rounded-btn bg-fill py-3 text-[12.5px] font-bold text-tx ring-1 ring-line"><Ic n={ic} s={19} className="text-acctx" />{t}</button>
}
