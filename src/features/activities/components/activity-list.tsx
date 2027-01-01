"use client"

import Link from "next/link"
import { ConfirmDeleteButton } from "@/components/shared/confirm-delete-button"
import { EmptyState } from "@/components/shared/empty-state"
import { formatRelative, personName } from "@/lib/format"
import { useT } from "@/lib/i18n/client"
import { deleteActivity } from "../actions"
import type { Activity } from "../types"
import { ActivityIcon } from "./activity-icon"

type ActivityListProps = {
  activities: Activity[]
  /** Show links to the related contact/deal (dashboard), hide on detail pages. */
  showLinks?: boolean
  canDelete?: boolean
  compact?: boolean
}

export function ActivityList({
  activities,
  showLinks = false,
  canDelete = false,
  compact = false,
}: ActivityListProps) {
  const t = useT()
  if (activities.length === 0) {
    return <EmptyState compact kind="activity" title={t("No activity yet.")} />
  }

  return (
    <ol className="relative space-y-5 before:absolute before:top-2 before:bottom-2 before:left-4 before:w-px before:bg-border">
      {activities.map((activity) => (
        <li
          id={`activity-${activity.id}`}
          key={activity.id}
          className="relative flex scroll-mt-20 gap-3"
        >
          <ActivityIcon type={activity.type} />
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 text-sm">
                <span className="font-medium capitalize">{activity.type}</span>
                {activity.subject ? <span> · {activity.subject}</span> : null}
                {showLinks && activity.contact ? (
                  <Link
                    href={`/contacts/${activity.contact.id}`}
                    className="ml-1 text-muted-foreground hover:underline"
                  >
                    {t("with")} {personName(activity.contact)}
                  </Link>
                ) : null}
              </div>
              {canDelete ? (
                <ConfirmDeleteButton
                  title={t("Delete activity?")}
                  action={deleteActivity.bind(null, activity.id, {
                    contactId: activity.contact_id,
                    dealId: activity.deal_id,
                  })}
                />
              ) : null}
            </div>
            {activity.body ? (
              compact ? (
                <details className="text-sm text-muted-foreground">
                  <summary className="w-fit cursor-pointer rounded-sm text-xs outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
                    {t("Read details")}
                  </summary>
                  <p className="mt-2 wrap-break-word whitespace-pre-line">{activity.body}</p>
                </details>
              ) : (
                <p className="text-sm whitespace-pre-line text-muted-foreground">{activity.body}</p>
              )
            ) : null}
            <p className="text-xs text-muted-foreground">
              {formatRelative(activity.occurred_at, t.locale)}
              {activity.created_by ? ` · ${activity.created_by.full_name}` : ""}
            </p>
          </div>
        </li>
      ))}
    </ol>
  )
}
