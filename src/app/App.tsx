// THRE3RIC SPACE · 트릭 스페이스 (만드는 곳)
import { useEffect, useState } from 'react'
import { boot, useStore } from '@/lib/store'
import { inDko } from '@/lib/bridge'
inDko()
import { SpaceAppIcon } from '@/brand/Wordmark'
import Intro from './Intro'
import Login from './Login'
import Shell from './Shell'

function wantIntro() {
  try {
    if (sessionStorage.getItem('s3-intro-seen')) return false
    if (localStorage.getItem('s3-intro') === 'once') { const d = new Date().toDateString(); if (localStorage.getItem('s3-intro-day') === d) return false; localStorage.setItem('s3-intro-day', d) }
    return true
  } catch { return true }
}

export default function App() {
  const st = useStore(s => s.boot)
  const [intro, setIntro] = useState(wantIntro)
  useEffect(() => { boot() }, [])
  return (
    <>
      {st === 'loading' && !intro && <div className="fixed inset-0 grid place-items-center bg-abyss"><span className="loading-pop"><SpaceAppIcon size={84} /></span></div>}
      {st === 'out' && <Login />}
      {st === 'in' && <Shell />}
      {intro && <Intro onDone={() => { try { sessionStorage.setItem('s3-intro-seen', '1') } catch { } setIntro(false) }} />}
    </>
  )
}
