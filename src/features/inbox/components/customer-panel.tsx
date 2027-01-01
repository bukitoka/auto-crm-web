"use client"

import { Building2, MapPin, Tag } from "lucide-react"
import type { ReactNode } from "react"
import { EntityAvatar } from "@/components/shared/entity-avatar"
import { Badge } from "@/components/ui/badge"
import { useT } from "@/lib/i18n/client"
import type { Conversation } from "../types"
import { CHANNEL_INFO, ChannelIcon } from "./channels"

export function CustomerPanel({
  conversation,
  action,
}: {
  conversation: Conversation
  action?: ReactNode
}) {
  const t = useT()
  const { customer, channel, live } = conversation
  return (
    <div className="space-y-4 p-4 text-sm">
      <div className="flex flex-col items-center gap-2 text-center">
        <EntityAvatar name={customer.name} className="size-16" />
        <div>
          <p className="font-semibold">{customer.name}</p>
          <p className="text-muted-foreground">{customer.handle}</p>
        </div>
      </div>
      <ul className="space-y-3 [&_svg]:size-4 [&_svg]:shrink-0">
        <li className="flex items-center gap-3">
          <ChannelIcon channel={channel} className="[&_svg]:size-3" />
          {CHANNEL_INFO[channel].name}
        </li>
        <li className="flex items-center gap-3 text-muted-foreground">
          <Building2 />
          {customer.company ?? t("No company")}
        </li>
        <li className="flex items-center gap-3 text-muted-foreground">
          <MapPin />
          {customer.location ?? t("Not set")}
        </li>
        <li className="flex items-center gap-3 text-muted-foreground">
          <Tag />
          {customer.tags.length ? (
            <span className="flex flex-wrap gap-1">
              {customer.tags.map((tag) => (
                <Badge key={tag} variant="outline">
                  {tag}
                </Badge>
              ))}
            </span>
          ) : (
            t("No tags")
          )}
        </li>
      </ul>
      {live?.pageUrl ? (
        <div>
          <p className="text-muted-foreground">{t("Started on")}</p>
          <p className="break-all">{live.pageUrl}</p>
        </div>
      ) : null}
      {action}
    </div>
  )
}
