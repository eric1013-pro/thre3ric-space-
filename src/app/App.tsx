// E3 · THRE3RIC STORE + SPACE (한 앱, 두 세계)
import { useEffect, useState } from 'react'
import { boot, useStore } from '@/lib/store'
import { inDko } from '@/lib/bridge'
inDko()
import { StoreAppIcon, SpaceAppIcon } from '@/brand/Wordmark'
import Intro from './Intro'
import Login from './Login'
import Root from './Root'

function wantIntro() {
  try {
    if (sessionStorage.getItem('e3-intro-seen')) return false
    if (localStorage.getItem('t3-intro') === 'once') { const d = new Date().toDateString(); if (localStorage.getItem('t3-intro-day') === d) return false; localStorage.setItem('t3-intro-day', d) }
    return true
  } catch { return true }
}

export default function App() {
  const st = useStore(s => s.boot), world = useStore(s => s.world)
  const [intro, setIntro] = useState(wantIntro)
  useEffect(() => { boot() }, [])
  return (
    <>
      {st === 'loading' && !intro && <div data-w={world} className="fixed inset-0 grid place-items-center bg-bg"><span className="loading-pop">{world === 'space' ? <SpaceAppIcon size={84} /> : <StoreAppIcon size={84} />}</span></div>}
      {st === 'out' && <Login />}
      {st === 'in' && <Root />}
      {intro && <Intro onDone={() => { try { sessionStorage.setItem('e3-intro-seen', '1') } catch { } setIntro(false) }} />}
    </>
  )
}
