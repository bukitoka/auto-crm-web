"use client"

import { Pencil } from "lucide-react"
import Link from "next/link"
import { ConfirmDeleteButton } from "@/components/shared/confirm-delete-button"
import { EmptyState } from "@/components/shared/empty-state"
import { EntityAvatar } from "@/components/shared/entity-avatar"
import { SortableHeader } from "@/components/shared/sortable-header"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatDate, formatDateTime } from "@/lib/format"
import { useT } from "@/lib/i18n/client"
import { deleteCompany } from "../actions"
import type { Company } from "../types"
import { CompanyFormDialog } from "./company-form-dialog"

export function CompaniesTable({
  companies,
  readOnly = false,
}: {
  companies: Company[]
  readOnly?: boolean
}) {
  const t = useT()
  if (companies.length === 0) {
    return (
      <EmptyState
        kind="company"
        title={t("No companies found")}
        description={
          readOnly
            ? t("Try a different search.")
            : t("Try a different search, or add your first company.")
        }
      />
    )
  }

  return (
    <div className="overflow-hidden rounded-lg border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <SortableHeader field="name">{t("Name")}</SortableHeader>
            <SortableHeader field="industry" className="hidden md:table-cell">
              {t("Industry")}
            </SortableHeader>
            <TableHead className="hidden md:table-cell">{t("Size")}</TableHead>
            <TableHead className="hidden lg:table-cell">{t("Owner")}</TableHead>
            <SortableHeader field="created_at" firstOrder="desc" className="hidden xl:table-cell">
              {t("Added")}
            </SortableHeader>
            {readOnly ? null : (
              <TableHead className="w-24">
                <span className="sr-only">{t("Actions")}</span>
              </TableHead>
            )}
          </TableRow>
        </TableHeader>
        <TableBody>
          {companies.map((company) => (
            <TableRow key={company.id}>
              <TableCell>
                <div className="flex items-center gap-3">
                  <EntityAvatar name={company.name} src={company.logo_url} shape="square" />
                  <div className="min-w-0">
                    <Link href={`/companies/${company.id}`} className="font-medium hover:underline">
                      {company.name}
                    </Link>
                    <div className="text-xs text-muted-foreground">
                      {company.domain ?? t("Not set")}
                    </div>
                  </div>
                </div>
              </TableCell>
              <TableCell className="hidden md:table-cell">
                {company.industry ?? t("Not set")}
              </TableCell>
              <TableCell className="hidden md:table-cell">{company.size ?? t("Not set")}</TableCell>
              <TableCell className="hidden text-muted-foreground lg:table-cell">
                {company.owner?.full_name ?? t("Not set")}
              </TableCell>
              <TableCell className="hidden text-muted-foreground xl:table-cell">
                <time
                  dateTime={company.created_at}
                  title={formatDateTime(company.created_at, t.locale)}
                >
                  {formatDate(company.created_at, t.locale)}
                </time>
              </TableCell>
              {readOnly ? null : (
                <TableCell>
                  <div className="flex justify-end gap-1">
                    <CompanyFormDialog
                      company={company}
                      trigger={
                        <Button variant="ghost" size="icon-sm" aria-label={t("Edit company")}>
                          <Pencil />
                        </Button>
                      }
                    />
                    <ConfirmDeleteButton
                      title={t("Delete {name}?", { name: company.name })}
                      description={t("Contacts and deals stay, but lose the link to this company.")}
                      action={deleteCompany.bind(null, company.id)}
                    />
                  </div>
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
