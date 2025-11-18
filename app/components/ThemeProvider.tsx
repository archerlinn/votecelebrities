'use client'

import { useEffect } from 'react'

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Always apply dark mode
    const root = document.documentElement
    root.classList.remove('light')
    root.classList.add('dark')
  }, [])

  return <>{children}</>
}

