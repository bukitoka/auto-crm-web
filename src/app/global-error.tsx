"use client"

import { Illustration } from "@/components/shared/illustration"
import { useT } from "@/lib/i18n/client"
import "./globals.css"

export default function GlobalError({
  retry,
}: {
  error: Error & { digest?: string }
  retry: () => void
}) {
  const t = useT()
  return (
    <html lang="en">
      <body className="flex min-h-svh flex-col items-center justify-center gap-4 p-6">
        <Illustration kind="broken" className="w-40" />
        <h1 className="text-xl font-semibold">{t("Something went wrong")}</h1>
        <button
          type="button"
          className="rounded-full bg-primary px-4 py-2 text-primary-foreground"
          onClick={() => retry()}
        >
          {t("Try again")}
        </button>
      </body>
    </html>
  )
}
