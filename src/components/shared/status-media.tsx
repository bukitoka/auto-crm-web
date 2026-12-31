import { cn } from "cn"
import { CircleCheck, Info, type LucideIcon, Trash2, TriangleAlert } from "lucide-react"
import { AlertDialogMedia } from "@/components/ui/alert-dialog"

export type StatusTone = "destructive" | "warning" | "success" | "info"

const tones: Record<StatusTone, { icon: LucideIcon; className: string }> = {
  destructive: { icon: Trash2, className: "bg-destructive/10 text-destructive" },
  warning: { icon: TriangleAlert, className: "bg-warning/10 text-warning" },
  success: { icon: CircleCheck, className: "bg-success/10 text-success" },
  info: { icon: Info, className: "bg-info/10 text-info" },
}

/** The icon at the head of a confirmation popup, coloured by what confirming does. */
export function StatusMedia({ tone, icon }: { tone: StatusTone; icon?: LucideIcon }) {
  const Icon = icon ?? tones[tone].icon
  return (
    <AlertDialogMedia data-tone={tone} className={cn(tones[tone].className)}>
      <Icon aria-hidden />
    </AlertDialogMedia>
  )
}
