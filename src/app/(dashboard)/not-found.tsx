import Link from "next/link"
import { EmptyState } from "@/components/shared/empty-state"
import { Button } from "@/components/ui/button"
import { HOME_PATH } from "@/lib/constants"
import { getT } from "@/lib/i18n/server"

export default async function DashboardNotFound() {
  const t = await getT()
  return (
    <EmptyState
      plain
      kind="not-found"
      title={t("Page not found")}
      description={t("This page or record does not exist, or was moved or deleted.")}
      action={
        <Button asChild variant="outline">
          <Link href={HOME_PATH}>{t("Back to home")}</Link>
        </Button>
      }
    />
  )
}
