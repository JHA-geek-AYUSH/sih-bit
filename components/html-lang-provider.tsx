"use client"

import { useEffect } from 'react'

interface HtmlLangProviderProps {
  locale: string
  children: React.ReactNode
}

export function HtmlLangProvider({ locale, children }: HtmlLangProviderProps) {
  useEffect(() => {
    // Set the lang attribute on the HTML element
    if (typeof document !== 'undefined') {
      document.documentElement.lang = locale
    }
  }, [locale])

  return <>{children}</>
}
