// 화면 이동 (탭 · 쌓이는 페이지)
import { createContext, useContext } from 'react'
import type { Work } from '@/lib/core'

export type Tab = 'home' | 'works' | 'road' | 'fb' | 'studio'
export type Page = { k: 'edit'; id?: string; step?: number } | { k: 'host' }
export type Nav = {
  tab: Tab
  setTab: (t: Tab) => void
  sid: string | null
  setSid: (id: string) => void
  stack: Page[]
  push: (p: Page) => void
  pop: () => void
  edit: (id?: string, step?: number) => void
  host: () => void
  preview: (w: Work) => void
}
export const NavCtx = createContext<Nav>(null as any)
export const useNav = () => useContext(NavCtx)
