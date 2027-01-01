import Link from "next/link"
import { EmptyState } from "@/components/shared/empty-state"
import { Button } from "@/components/ui/button"
import { HOME_PATH } from "@/lib/constants"
import { getT } from "@/lib/i18n/server"

export default async function NotFound() {
  const t = await getT()
  return (
    <main className="flex min-h-svh items-center justify-center p-6">
      <EmptyState
        plain
        kind="not-found"
        title={t("Page not found")}
        description={t("The page you are looking for does not exist or was moved or removed.")}
        action={
          <Button asChild>
            <Link href={HOME_PATH}>{t("Back to home")}</Link>
          </Button>
        }
      />
    </main>
  )
}
