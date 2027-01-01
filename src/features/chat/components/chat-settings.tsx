"use client"

import { Copy, ExternalLink } from "lucide-react"
import { type FormEvent, useEffect, useState, useTransition } from "react"
import { ComboboxSelect } from "@/components/shared/combobox-select"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { useT } from "@/lib/i18n/client"
import { toastResult } from "@/lib/toast-result"
import { saveChatSettings } from "../actions"
import type { ChatSettings } from "../types"

const LANGUAGES = [
  { value: "en", label: "English" },
  { value: "id", label: "Bahasa" },
]

export function ChatSettingsForm({ settings }: { settings: ChatSettings }) {
  const t = useT()
  const [enabled, setEnabled] = useState(settings.enabled)
  const [title, setTitle] = useState(settings.title)
  const [greeting, setGreeting] = useState(settings.greeting)
  const [language, setLanguage] = useState(settings.language)
  const [domains, setDomains] = useState(settings.allowed_domains.join("\n"))
  const [origin, setOrigin] = useState("")
  const [isPending, startTransition] = useTransition()
  // Only the browser knows the address it reached us on.
  useEffect(() => setOrigin(window.location.origin), [])
  const snippet = `<script src="${origin}/widget.js" data-site="${settings.site_key}" async></script>`

  function submit(event: FormEvent) {
    event.preventDefault()
    startTransition(async () => {
      const result = await saveChatSettings({
        enabled,
        title,
        greeting,
        language,
        allowed_domains: domains.split(/[\s,]+/).filter(Boolean),
      })
      toastResult(result, "Saved")
    })
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <Label htmlFor="chat-enabled">{t("Show the chat on your website")}</Label>
        <Switch id="chat-enabled" checked={enabled} onCheckedChange={setEnabled} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="chat-title">{t("Title")}</Label>
          <Input
            id="chat-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={60}
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="chat-language">{t("Language")}</Label>
          <ComboboxSelect
            id="chat-language"
            options={LANGUAGES}
            value={language}
            onChange={(value) => value && setLanguage(value as ChatSettings["language"])}
          />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="chat-greeting">{t("Greeting")}</Label>
        <Textarea
          id="chat-greeting"
          value={greeting}
          onChange={(event) => setGreeting(event.target.value)}
          rows={2}
          maxLength={300}
          required
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="chat-domains">{t("Websites allowed to show it, one per line")}</Label>
        <Textarea
          id="chat-domains"
          value={domains}
          onChange={(event) => setDomains(event.target.value)}
          placeholder="example.com"
          rows={3}
        />
      </div>
      <Button type="submit" disabled={isPending}>
        {t("Save changes")}
      </Button>
      <div className="space-y-2 border-t pt-4">
        <p className="text-sm font-medium">{t("Paste this before </body> on your website")}</p>
        <code className="block rounded-md bg-muted p-3 font-mono text-xs break-all">{snippet}</code>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              void navigator.clipboard
                .writeText(snippet)
                .then(() => toastResult({ ok: true, data: undefined }, "Copied"))
            }}
          >
            <Copy />
            {t("Copy snippet")}
          </Button>
          {settings.enabled ? (
            <Button variant="ghost" size="sm" asChild>
              <a href={`/widget?site=${settings.site_key}`} target="_blank" rel="noreferrer">
                <ExternalLink />
                {t("Preview")}
              </a>
            </Button>
          ) : null}
        </div>
      </div>
    </form>
  )
}
