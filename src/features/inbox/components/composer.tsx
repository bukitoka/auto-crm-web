"use client"

import { Clock, SendHorizontal } from "lucide-react"
import { type FormEvent, useState } from "react"
import { ComboboxSelect } from "@/components/shared/combobox-select"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { useT } from "@/lib/i18n/client"
import { cn } from "@/lib/utils"
import { SAVED_REPLIES } from "../sample-data"

const REPLY_OPTIONS = SAVED_REPLIES.map((text) => ({ value: text, label: text }))

export function Composer({
  windowClosed,
  onSend,
}: {
  windowClosed: boolean
  onSend: (from: "us" | "note", text: string) => void
}) {
  const t = useT()
  const [mode, setMode] = useState<"us" | "note">("us")
  const [text, setText] = useState("")
  const blocked = mode === "us" && windowClosed

  function submit(event?: FormEvent) {
    event?.preventDefault()
    if (blocked || !text.trim()) return
    onSend(mode, text.trim())
    setText("")
  }

  return (
    <form onSubmit={submit} className="space-y-2 border-t p-3">
      <div className="flex flex-wrap items-center gap-2">
        <Tabs value={mode} onValueChange={(value) => setMode(value as "us" | "note")}>
          <TabsList>
            <TabsTrigger value="us">{t("Reply")}</TabsTrigger>
            <TabsTrigger value="note">{t("Note")}</TabsTrigger>
          </TabsList>
        </Tabs>
        {mode === "us" && !windowClosed ? (
          <ComboboxSelect
            options={REPLY_OPTIONS}
            value=""
            onChange={(value) => value && setText(value)}
            placeholder={t("Saved replies")}
            aria-label={t("Saved replies")}
            className="ml-auto w-48"
          />
        ) : null}
      </div>
      {blocked ? (
        <p role="status" className="flex items-start gap-2 text-sm text-warning">
          <Clock className="mt-0.5 size-4 shrink-0" />
          {t(
            "It's been over 24 hours since they wrote. This channel needs an approved template to start again.",
          )}
        </p>
      ) : (
        <Textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            // Enter sends; Shift+Enter makes a new line.
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              submit(event)
            }
          }}
          aria-label={mode === "us" ? t("Write a reply") : t("Write a note for your team")}
          placeholder={mode === "us" ? t("Write a reply") : t("Write a note for your team")}
          rows={3}
          maxLength={2000}
          className={cn(mode === "note" && "bg-warning/10")}
        />
      )}
      <div className="flex justify-end">
        <Button type="submit" size="sm" disabled={blocked || !text.trim()}>
          <SendHorizontal />
          {mode === "us" ? t("Send") : t("Add note")}
        </Button>
      </div>
    </form>
  )
}
