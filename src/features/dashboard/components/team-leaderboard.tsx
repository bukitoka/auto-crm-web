"use client"

import { EmptyState } from "@/components/shared/empty-state"
import { EntityAvatar } from "@/components/shared/entity-avatar"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatCurrency } from "@/lib/format"
import { useT } from "@/lib/i18n/client"
import type { TeamMemberStats } from "../types"
import { Delta } from "./comparison"

/** Active users ranked by value won in the period (the API sorts). */
export function TeamLeaderboard({ team }: { team: TeamMemberStats[] }) {
  const t = useT()
  if (team.length === 0) {
    return (
      <EmptyState
        compact
        kind="team"
        title={t("No team results yet. Wins and open work will appear here.")}
      />
    )
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t("Owner")}</TableHead>
          <TableHead className="text-right">{t("Won")}</TableHead>
          <TableHead className="text-right">{t("Open deals")}</TableHead>
          <TableHead className="text-right">{t("Open tasks")}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {team.map((member) => (
          <TableRow key={member.user.id}>
            <TableCell>
              <div className="flex items-center gap-2">
                <EntityAvatar
                  name={member.user.full_name}
                  src={member.user.avatar_url}
                  className="size-7"
                />
                <span className="truncate font-medium">{member.user.full_name}</span>
              </div>
            </TableCell>
            <TableCell className="text-right tabular-nums">
              {formatCurrency(member.won_value)}
              <Delta
                current={member.won_value}
                previous={member.previous_won_value}
                kind="money"
                className="justify-end"
              />
            </TableCell>
            <TableCell className="text-right tabular-nums">
              {formatCurrency(member.open_deals_value)}
            </TableCell>
            <TableCell className="text-right tabular-nums">{member.open_tasks}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
