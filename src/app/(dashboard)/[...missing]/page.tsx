import type { Metadata } from "next"
import { notFound } from "next/navigation"

export const metadata: Metadata = { title: "Page not found" }

/**
 * Catches addresses no page matches, so the 404 shows inside the app (`../not-found.tsx`) with the
 * sidebar and top bar, not on a page of its own.
 */
export default function MissingPage() {
  notFound()
}
