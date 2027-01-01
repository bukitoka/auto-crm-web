"use client"

import { Pencil } from "lucide-react"
import Link from "next/link"
import { BulkBar } from "@/components/shared/bulk-bar"
import { ConfirmDeleteButton } from "@/components/shared/confirm-delete-button"
import { EmptyState } from "@/components/shared/empty-state"
import { EntityAvatar } from "@/components/shared/entity-avatar"
import { SortableHeader } from "@/components/shared/sortable-header"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { AiScoreBadge } from "@/features/ai/components/ai-score-badge"
import type { CompanyRef } from "@/features/companies/types"
import { useSelection } from "@/hooks/use-selection"
import { formatDate, formatDateTime, personName } from "@/lib/format"
import { useT } from "@/lib/i18n/client"
import { deleteContact } from "../actions"
import type { Contact } from "../types"
import { ContactBulkActions } from "./contact-bulk-actions"
import { ContactFormDialog } from "./contact-form-dialog"
import { ContactStatusBadge } from "./contact-status-badge"

type ContactsTableProps = {
  contacts: Contact[]
  companies: CompanyRef[]
  readOnly?: boolean
}

export function ContactsTable({ contacts, companies, readOnly = false }: ContactsTableProps) {
  const t = useT()
  const selection = useSelection(contacts.map((row) => row.id))
  if (contacts.length === 0) {
    return (
      <EmptyState
        kind="contact"
        title={t("No contacts found")}
        description={
          readOnly
            ? t("Try a different search or filter.")
            : t("Try a different search or filter, or add your first contact.")
        }
      />
    )
  }

  return (
    <div className="overflow-hidden rounded-lg border bg-card">
      <BulkBar count={selection.selected.length} onClear={selection.clear}>
        <ContactBulkActions ids={selection.selected} onDone={selection.clear} />
      </BulkBar>
      <Table>
        <TableHeader>
          <TableRow>
            {readOnly ? null : (
              <TableHead className="w-10">
                <Checkbox
                  aria-label={t("Select all contacts")}
                  checked={selection.all === true ? true : selection.all ? "indeterminate" : false}
                  onCheckedChange={selection.toggleAll}
                />
              </TableHead>
            )}
            <SortableHeader field="name">{t("Name")}</SortableHeader>
            <SortableHeader field="company" className="hidden md:table-cell">
              {t("Company")}
            </SortableHeader>
            <SortableHeader field="status">{t("Status")}</SortableHeader>
            <SortableHeader field="ai_score" className="hidden lg:table-cell">
              {t("AI score")}
            </SortableHeader>
            <TableHead className="hidden lg:table-cell">{t("Owner")}</TableHead>
            <SortableHeader field="created_at" firstOrder="desc" className="hidden xl:table-cell">
              {t("Added")}
            </SortableHeader>
            {readOnly ? null : (
              <TableHead className="w-24 text-right">
                <span className="sr-only">{t("Actions")}</span>
              </TableHead>
            )}
          </TableRow>
        </TableHeader>
        <TableBody>
          {contacts.map((contact) => (
            <TableRow
              key={contact.id}
              data-state={selection.has(contact.id) ? "selected" : undefined}
            >
              {readOnly ? null : (
                <TableCell>
                  <Checkbox
                    aria-label={t("Select {name}", { name: personName(contact) })}
                    checked={selection.has(contact.id)}
                    onCheckedChange={() => selection.toggle(contact.id)}
                  />
                </TableCell>
              )}
              <TableCell>
                <div className="flex items-center gap-3">
                  <EntityAvatar name={personName(contact)} src={contact.avatar_url} />
                  <div className="min-w-0">
                    <Link href={`/contacts/${contact.id}`} className="font-medium hover:underline">
                      {personName(contact)}
                    </Link>
                    <div className="text-xs text-muted-foreground">
                      {contact.email ?? contact.job_title ?? t("Not set")}
                    </div>
                  </div>
                </div>
              </TableCell>
              <TableCell className="hidden md:table-cell">
                {contact.company ? (
                  <Link href={`/companies/${contact.company.id}`} className="hover:underline">
                    {contact.company.name}
                  </Link>
                ) : (
                  <span className="text-muted-foreground">{t("Not set")}</span>
                )}
              </TableCell>
              <TableCell>
                <ContactStatusBadge status={contact.status} />
              </TableCell>
              <TableCell className="hidden lg:table-cell">
                <AiScoreBadge score={contact.ai_score} />
              </TableCell>
              <TableCell className="hidden text-muted-foreground lg:table-cell">
                {contact.owner?.full_name ?? t("Not set")}
              </TableCell>
              <TableCell className="hidden text-muted-foreground xl:table-cell">
                <time
                  dateTime={contact.created_at}
                  title={formatDateTime(contact.created_at, t.locale)}
                >
                  {formatDate(contact.created_at, t.locale)}
                </time>
              </TableCell>
              {readOnly ? null : (
                <TableCell>
                  <div className="flex justify-end gap-1">
                    <ContactFormDialog
                      contact={contact}
                      companies={companies}
                      trigger={
                        <Button variant="ghost" size="icon-sm" aria-label={t("Edit contact")}>
                          <Pencil />
                        </Button>
                      }
                    />
                    <ConfirmDeleteButton
                      title={t("Delete {value0}?", { value0: personName(contact) })}
                      description={t("The contact and its activities will be removed.")}
                      action={deleteContact.bind(null, contact.id)}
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
