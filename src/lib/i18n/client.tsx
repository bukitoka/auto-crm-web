"use client"

import { createContext, type ReactNode, useContext, useMemo } from "react"
import { type Locale, type Translate, translator } from "."

// Defaults to English, so components render without a provider (tests).
const LocaleContext = createContext<Locale>("en")

export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <LocaleContext value={locale}>{children}</LocaleContext>
}

export const useLocale = () => useContext(LocaleContext)

export function useT(): Translate {
  const locale = useLocale()
  return useMemo(() => translator(locale), [locale])
}

/** A translated label for components that also render on the server. */
export function T({ children }: { children: string }) {
  return useT()(children)
}
