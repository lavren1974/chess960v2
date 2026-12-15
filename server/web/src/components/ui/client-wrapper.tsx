'use client'

import { useSyncExternalStore } from 'react'

const subscribe = () => () => {}

export function ClientWrapper({ children }: { children: React.ReactNode }) {
  const mounted = useSyncExternalStore(subscribe, () => true, () => false)

  if (!mounted) return null

  return children
}
