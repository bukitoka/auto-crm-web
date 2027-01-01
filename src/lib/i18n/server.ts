import "server-only"
import { cookies } from "next/headers"
import { LOCALE_COOKIE, type Locale, type Translate, toLocale, translator } from "."

export async function getLocale(): Promise<Locale> {
  return toLocale((await cookies()).get(LOCALE_COOKIE)?.value)
}

export async function getT(): Promise<Translate> {
  return translator(await getLocale())
}
