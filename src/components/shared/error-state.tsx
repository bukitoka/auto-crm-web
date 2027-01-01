"use client"

import { useEffect } from "react"
import { Button } from "@/components/ui/button"
import { useT } from "@/lib/i18n/client"
import { EmptyState } from "./empty-state"

type ErrorStateProps = {
  error: Error & { digest?: string }
  retry: () => void
}

/** Shared body for `error.tsx` files. */
export function ErrorState({ error, retry }: ErrorStateProps) {
  const t = useT()
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <EmptyState
      plain
      kind="broken"
      title={t("Something went wrong")}
      description={t(
        "We couldn't load this page. Check that the API server is running, then try again.",
      )}
      action={<Button onClick={() => retry()}>{t("Try again")}</Button>}
    />
  )
}
