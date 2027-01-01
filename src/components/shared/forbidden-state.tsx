"use client"

import Link from "next/link"
import { EmptyState } from "@/components/shared/empty-state"
import { Button } from "@/components/ui/button"
import { HOME_PATH } from "@/lib/constants"
import { useT } from "@/lib/i18n/client"

/** Shown in place of a page the current role cannot open. */
export function ForbiddenState({ description }: { description: string }) {
  const t = useT()
  return (
    <EmptyState
      plain
      kind="locked"
      title={t("You don't have access to this page")}
      description={description}
      action={
        <Button asChild variant="outline">
          <Link href={HOME_PATH}>{t("Back to home")}</Link>
        </Button>
      }
    />
  )
}
