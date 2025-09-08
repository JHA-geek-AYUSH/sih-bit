'use client'

import { useTheme } from 'next-themes'
import { useEffect, useState } from 'react'

export function ThemeDebug() {
  const { theme, resolvedTheme, setTheme, systemTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return <div className="text-xs text-muted-foreground">Loading theme debug...</div>
  }

  return (
    <div className="fixed bottom-4 left-4 p-3 bg-card border rounded-lg text-xs space-y-1 z-50 max-w-48">
      <div className="font-semibold">Theme Debug:</div>
      <div>theme: {theme}</div>
      <div>resolvedTheme: {resolvedTheme}</div>
      <div>systemTheme: {systemTheme}</div>
      <div>HTML class: {document.documentElement.className}</div>
      <div className="flex gap-1 pt-1">
        <button 
          onClick={() => setTheme('light')} 
          className="px-2 py-1 bg-yellow-200 text-black rounded text-xs"
        >
          Light
        </button>
        <button 
          onClick={() => setTheme('dark')} 
          className="px-2 py-1 bg-gray-800 text-white rounded text-xs"
        >
          Dark
        </button>
        <button 
          onClick={() => setTheme('system')} 
          className="px-2 py-1 bg-blue-200 text-black rounded text-xs"
        >
          System
        </button>
      </div>
    </div>
  )
}
