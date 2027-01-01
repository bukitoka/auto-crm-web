import { id } from "./id"

export const LOCALES = ["en", "id"] as const
export type Locale = (typeof LOCALES)[number]
export const LOCALE_COOKIE = "locale"

export const toLocale = (value: unknown): Locale => (value === "id" ? "id" : "en")

export type Translate = ((text: string, vars?: Record<string, string | number>) => string) & {
  /** For date and number formatting. */
  locale: Locale
}

export const translator = (locale: Locale): Translate =>
  Object.assign(
    (text: string, vars?: Record<string, string | number>) => translate(locale, text, vars),
    { locale },
  )

/**
 * The English text is the key, so English needs no dictionary and an untranslated
 * string still reads correctly. `{name}` placeholders are filled from `vars`.
 */
export function translate(
  locale: Locale,
  text: string,
  vars?: Record<string, string | number>,
): string {
  const found = locale === "id" ? (id[text] ?? text) : text
  if (!vars) return found
  return found.replace(/\{(\w+)\}/g, (match, name) => String(vars[name] ?? match))
}

/** For code outside React (toasts, helpers): reads the language the page was rendered in. */
export const tNow = (text: string, vars?: Record<string, string | number>) =>
  translate(toLocale(globalThis.document?.documentElement.lang), text, vars)
