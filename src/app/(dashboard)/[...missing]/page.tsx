import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getT } from "@/lib/i18n/server"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT()
  return { title: t("Page not found") }
}

/**
 * Catches addresses no page matches, so the 404 shows inside the app (`../not-found.tsx`) with the
 * sidebar and top bar, not on a page of its own.
 */
export default function MissingPage() {
  notFound()
}
