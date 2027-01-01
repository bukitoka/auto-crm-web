import { Camera, Globe, type LucideIcon, MessageCircle, Send } from "lucide-react"
import { series } from "@/lib/series"
import { cn } from "@/lib/utils"
import type { Channel } from "../types"

export const CHANNEL_INFO: Record<
  Channel,
  { name: string; icon: LucideIcon; color: keyof typeof series; needs: string }
> = {
  whatsapp: {
    name: "WhatsApp",
    icon: MessageCircle,
    color: "emerald",
    needs: "Needs a WhatsApp Business Platform number",
  },
  instagram: {
    name: "Instagram",
    icon: Camera,
    color: "pink",
    needs: "Needs an Instagram business account",
  },
  messenger: { name: "Messenger", icon: Send, color: "blue", needs: "Needs a Facebook Page" },
  livechat: {
    name: "Live chat",
    icon: Globe,
    color: "violet",
    needs: "Your website, set up in Settings",
  },
}

export function ChannelIcon({ channel, className }: { channel: Channel; className?: string }) {
  const { icon: Icon, color, name } = CHANNEL_INFO[channel]
  return (
    <span
      role="img"
      aria-label={name}
      className={cn(
        "flex size-5 shrink-0 items-center justify-center rounded-full",
        series[color].soft,
        className,
      )}
    >
      <Icon className="size-3" />
    </span>
  )
}
