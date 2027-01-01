"use client"

import { Bell } from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import { EmptyState } from "@/components/shared/empty-state"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { useT } from "@/lib/i18n/client"

export type Notice = { kind: "task" | "deal" | "lead" | "chat"; id: string; title: string }

const KINDS = {
  chat: { label: "Unread website chat", href: () => "/inbox" },
  task: { label: "Overdue task", href: () => "/follow-ups" },
  deal: { label: "Deal needs a next step", href: (id: string) => `/deals/${id}` },
  lead: { label: "Lead not contacted yet", href: (id: string) => `/contacts/${id}` },
}
const SHOWN = 6

/** What needs a follow-up now, from the same list as the follow-up inbox. */
export function NotificationBell({ items }: { items: Notice[] }) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          className="relative"
          aria-label={t("Notifications ({count})", { count: items.length })}
        >
          <Bell />
          {items.length > 0 ? (
            <span
              aria-hidden
              className="absolute -top-1 -right-1 min-w-4 rounded-full bg-destructive px-1 text-[10px] leading-4 font-semibold text-white"
            >
              {items.length > 99 ? "99+" : items.length}
            </span>
          ) : null}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80">
        {items.length === 0 ? (
          <EmptyState compact kind="done" title={t("Nothing to review here.")} />
        ) : (
          <>
            <ul className="divide-y">
              {items.slice(0, SHOWN).map((item) => (
                <li key={`${item.kind}-${item.id}`}>
                  <Link
                    href={KINDS[item.kind].href(item.id)}
                    onClick={close}
                    className="block rounded-sm py-2 hover:underline"
                  >
                    <span className="block truncate font-medium">{item.title}</span>
                    <span className="text-xs text-muted-foreground">
                      {t(KINDS[item.kind].label)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <Button asChild variant="outline" size="sm">
              <Link href="/follow-ups" onClick={close}>
                {t("View all follow-ups")}
              </Link>
            </Button>
          </>
        )}
      </PopoverContent>
    </Popover>
  )
}
