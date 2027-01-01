import { Plus } from "lucide-react"
import type { Metadata } from "next"
import { ForbiddenState } from "@/components/shared/forbidden-state"
import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import { getCurrentUser } from "@/features/auth/api"
import { listTeam } from "@/features/users/api"
import { AdminFormDialog } from "@/features/users/components/admin-form-dialog"
import { TeamTable } from "@/features/users/components/team-table"
import { canManageAdmins } from "@/features/users/roles"
import { getT } from "@/lib/i18n/server"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT()
  return { title: t("Admins") }
}

export default async function TeamPage() {
  const t = await getT()
  const user = await getCurrentUser()
  if (!canManageAdmins(user)) {
    return <ForbiddenState description={t("Only the super admin manages admin accounts.")} />
  }

  const admins = await listTeam()

  return (
    <>
      <PageHeader
        art="team"
        title={t("Admins")}
        description={t(
          "Create admin accounts, edit their details and reset passwords, or switch them on or off. Each admin works on their own records.",
        )}
        actions={
          <AdminFormDialog
            trigger={
              <Button>
                <Plus />
                {t("New admin")}
              </Button>
            }
          />
        }
      />
      <TeamTable users={admins} />
    </>
  )
}
