"use client"

import { KeyRound, Pencil, Plus } from "lucide-react"
import { EmptyState } from "@/components/shared/empty-state"
import { EntityAvatar } from "@/components/shared/entity-avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatDate } from "@/lib/format"
import { useT } from "@/lib/i18n/client"
import type { User } from "../types"
import { AdminActiveSwitch } from "./admin-active-switch"
import { AdminEditDialog } from "./admin-edit-dialog"
import { AdminFormDialog } from "./admin-form-dialog"
import { AdminPasswordDialog } from "./admin-password-dialog"

export function TeamTable({ users }: { users: User[] }) {
  const t = useT()
  if (users.length === 0) {
    return (
      <EmptyState
        kind="team"
        title={t("No admins yet")}
        description={t(
          "Only you can create admin accounts. Add the first one so someone can start working on contacts and deals.",
        )}
        action={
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
    )
  }

  return (
    <div className="overflow-hidden rounded-lg border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("Name")}</TableHead>
            <TableHead className="hidden md:table-cell">{t("Joined")}</TableHead>
            <TableHead>{t("Status")}</TableHead>
            <TableHead className="w-20">{t("Active")}</TableHead>
            <TableHead className="w-24">
              <span className="sr-only">{t("Actions")}</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => (
            <TableRow key={user.id}>
              <TableCell>
                <div className="flex items-center gap-3">
                  <EntityAvatar name={user.full_name} src={user.avatar_url} />
                  <div className="min-w-0">
                    <p className="truncate font-medium">{user.full_name}</p>
                    <p className="truncate text-sm text-muted-foreground">{user.email}</p>
                  </div>
                </div>
              </TableCell>
              <TableCell className="hidden text-muted-foreground md:table-cell">
                {formatDate(user.created_at, t.locale)}
              </TableCell>
              <TableCell>
                <Badge variant={user.is_active ? "secondary" : "outline"}>
                  {user.is_active ? t("Active") : t("Inactive")}
                </Badge>
              </TableCell>
              <TableCell>
                <AdminActiveSwitch id={user.id} name={user.full_name} isActive={user.is_active} />
              </TableCell>
              <TableCell>
                <div className="flex justify-end gap-1">
                  <AdminEditDialog
                    user={user}
                    trigger={
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={t("Edit {full_name}", { full_name: user.full_name })}
                      >
                        <Pencil />
                      </Button>
                    }
                  />
                  <AdminPasswordDialog
                    user={user}
                    trigger={
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={t("Reset password for {full_name}", {
                          full_name: user.full_name,
                        })}
                        title={t("Reset password")}
                      >
                        <KeyRound />
                      </Button>
                    }
                  />
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
