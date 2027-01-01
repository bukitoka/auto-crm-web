"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Archive, ArchiveRestore, MoreHorizontal, Pencil, Trash2 } from "lucide-react"
import { usePathname, useRouter } from "next/navigation"
import { type ReactNode, useState, useTransition } from "react"
import { useForm } from "react-hook-form"
import { StatusMedia } from "@/components/shared/status-media"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { FieldError } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { useT } from "@/lib/i18n/client"
import { toastResult } from "@/lib/toast-result"
import { deleteConversation, renameConversation, setConversationArchived } from "../actions"
import { renameSchema } from "../schemas"
import type { Conversation } from "../types"

type ConversationMenuProps = {
  conversation: Conversation
  /** The "⋯" button; defaults to a small ghost icon button. */
  trigger?: ReactNode
  /** Called after archive/restore/delete (the chat leaves the current list). */
  onRemoved?: () => void
  align?: "start" | "end"
  side?: "right" | "bottom"
}

/** Archiving or deleting the chat that is currently open navigates back to /assistant. */
export function ConversationMenu({
  conversation,
  trigger,
  onRemoved,
  align = "end",
  side = "bottom",
}: ConversationMenuProps) {
  const t = useT()
  const router = useRouter()
  const pathname = usePathname()
  const [renaming, setRenaming] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const form = useForm({
    resolver: zodResolver(renameSchema),
    defaultValues: { title: conversation.title },
  })
  const title = form.watch("title")
  const titleError = form.formState.errors.title
  const [isPending, startTransition] = useTransition()
  const isOpenChat = pathname === `/assistant/${conversation.id}`

  function leaveIfOpen() {
    onRemoved?.()
    if (isOpenChat) router.push("/assistant")
  }

  const rename = form.handleSubmit((values) =>
    startTransition(async () => {
      const result = await renameConversation(conversation.id, values.title)
      if (!toastResult(result, "Chat renamed")) return
      setRenaming(false)
      router.refresh()
    }),
  )

  function toggleArchived() {
    const archive = !conversation.is_archived
    startTransition(async () => {
      const result = await setConversationArchived(conversation.id, archive)
      if (!toastResult(result, archive ? "Chat archived" : "Chat restored")) return
      leaveIfOpen()
      router.refresh()
    })
  }

  function remove() {
    startTransition(async () => {
      if (!toastResult(await deleteConversation(conversation.id), "Chat deleted")) return
      setDeleting(false)
      leaveIfOpen()
      router.refresh()
    })
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          {trigger ?? (
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label={t("Options for {title}", { title: conversation.title })}
            >
              <MoreHorizontal />
            </Button>
          )}
        </DropdownMenuTrigger>
        <DropdownMenuContent align={align} side={side} className="w-44">
          <DropdownMenuItem
            onSelect={() => {
              form.reset({ title: conversation.title })
              setRenaming(true)
            }}
          >
            <Pencil />
            {t("Rename")}
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={toggleArchived}>
            {conversation.is_archived ? <ArchiveRestore /> : <Archive />}
            {conversation.is_archived ? t("Restore") : t("Archive")}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onSelect={() => setDeleting(true)}>
            <Trash2 />
            {t("Delete")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={renaming} onOpenChange={setRenaming}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("Rename chat")}</DialogTitle>
            <DialogDescription>{t("Give it a name you'll recognise later.")}</DialogDescription>
          </DialogHeader>
          <form id={`rename-${conversation.id}`} onSubmit={rename}>
            <Input
              {...form.register("title")}
              aria-invalid={!!titleError}
              aria-label={t("Chat name")}
              maxLength={200}
              autoFocus
            />
            <FieldError className="mt-2" errors={[titleError]} />
          </form>
          <DialogFooter>
            <Button variant="outline" type="button" onClick={() => setRenaming(false)}>
              {t("Cancel")}
            </Button>
            <Button
              type="submit"
              form={`rename-${conversation.id}`}
              disabled={isPending || !title.trim()}
            >
              {isPending ? <Spinner /> : null}
              {t("Save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleting} onOpenChange={setDeleting}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <StatusMedia tone="destructive" />
            <AlertDialogTitle>{t("Delete this chat?")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t(
                "“{title}” and its messages will be removed. Records the assistant created stay in the CRM.",
                { title: conversation.title },
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("Cancel")}</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={isPending}
              onClick={(event) => {
                event.preventDefault()
                remove()
              }}
            >
              {t("Delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
