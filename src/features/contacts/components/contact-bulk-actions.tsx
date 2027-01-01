"use client"

import { Tag } from "lucide-react"
import { useState, useTransition } from "react"
import { ComboboxSelect } from "@/components/shared/combobox-select"
import { ConfirmDeleteButton } from "@/components/shared/confirm-delete-button"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useT } from "@/lib/i18n/client"
import { enumOptions } from "@/lib/options"
import { toastResult } from "@/lib/toast-result"
import { bulkContacts, type ContactBulkChange } from "../actions"

const STATUSES = ["lead", "prospect", "customer", "churned"]

export function ContactBulkActions({ ids, onDone }: { ids: string[]; onDone: () => void }) {
  const t = useT()
  const [tag, setTag] = useState("")
  const [isPending, startTransition] = useTransition()

  function apply(change: ContactBulkChange) {
    startTransition(async () => {
      const result = await bulkContacts(ids, change)
      if (toastResult(result, "Contacts updated")) {
        setTag("")
        onDone()
      }
    })
  }

  return (
    <>
      <ComboboxSelect
        options={enumOptions(STATUSES)}
        value=""
        onChange={(status) => status && apply({ action: "set_status", status })}
        placeholder="Set status…"
        aria-label={t("Set status")}
        disabled={isPending}
        className="w-40"
      />
      <form
        className="flex items-center gap-1"
        onSubmit={(event) => {
          event.preventDefault()
          if (tag.trim()) apply({ action: "add_tag", tag: tag.trim() })
        }}
      >
        <Input
          value={tag}
          onChange={(event) => setTag(event.target.value)}
          placeholder={t("Tag")}
          aria-label={t("Tag")}
          maxLength={50}
          className="w-32"
        />
        <Button type="submit" variant="outline" disabled={isPending || !tag.trim()}>
          <Tag />
          {t("Add tag")}
        </Button>
      </form>
      <ConfirmDeleteButton
        variant="button"
        title={t("Delete {count} contacts?", { count: ids.length })}
        description={t("The contacts and their activities will be removed.")}
        action={async () => {
          const result = await bulkContacts(ids, { action: "delete" })
          if (result.ok) onDone()
          return result.ok ? { ok: true, data: undefined } : result
        }}
      />
    </>
  )
}
