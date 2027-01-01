"use client"

import { AiEye } from "@/components/shared/ai-eye"
import { Badge } from "@/components/ui/badge"
import { useT } from "@/lib/i18n/client"

type BadgeVariant = React.ComponentProps<typeof Badge>["variant"]

/** Hot leads (≥ 70) are green, warm (≥ 40) amber, cold muted. */
export function scoreVariant(score: number): BadgeVariant {
  if (score >= 70) return "success"
  if (score >= 40) return "warning"
  return "secondary"
}

export function AiScoreBadge({ score }: { score: number | null }) {
  const t = useT()
  if (score === null || score === undefined) {
    return <span className="text-sm text-muted-foreground">{t("Not set")}</span>
  }
  return (
    <Badge variant={scoreVariant(score)} className="tabular-nums">
      <AiEye data-icon="inline-start" />
      {score}
    </Badge>
  )
}
