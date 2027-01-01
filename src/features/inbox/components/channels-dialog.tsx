"use client"

import { Plug } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { useT } from "@/lib/i18n/client"
import { CHANNELS } from "../types"
import { CHANNEL_INFO, ChannelIcon } from "./channels"

/** What each channel will need before it can carry real messages. */
export function ChannelsDialog({ liveChatOn }: { liveChatOn: boolean }) {
  const t = useT()
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Plug />
          {t("Channels")}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("Channels")}</DialogTitle>
          <DialogDescription>
            {t("Live chat is real. The other channels show sample conversations until connected.")}
          </DialogDescription>
        </DialogHeader>
        <ul className="divide-y">
          {CHANNELS.map((channel) => (
            <li key={channel} className="flex items-center gap-3 py-3">
              <ChannelIcon channel={channel} className="size-8 [&_svg]:size-4" />
              <div className="min-w-0 flex-1">
                <p className="font-medium">{CHANNEL_INFO[channel].name}</p>
                <p className="text-sm text-muted-foreground">{t(CHANNEL_INFO[channel].needs)}</p>
              </div>
              {channel === "livechat" && liveChatOn ? (
                <Badge variant="success">{t("Connected")}</Badge>
              ) : (
                <Badge variant="secondary">{t("Not connected")}</Badge>
              )}
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  )
}
