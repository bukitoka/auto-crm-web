"use client"

import { ChevronsUpDown, Info, LogOut, Settings } from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import { EntityAvatar } from "@/components/shared/entity-avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar"
import { AboutDialog } from "@/features/about/components/about-dialog"
import type { Changelog } from "@/features/about/data"
import { logout } from "@/features/auth/actions"
import type { User } from "@/features/users/types"
import type { VersionInfo } from "@/lib/app-version"
import { useT } from "@/lib/i18n/client"

function UserSummary({ user }: { user: User }) {
  return (
    <>
      <EntityAvatar
        name={user.full_name}
        src={user.avatar_url}
        className="size-8"
        fallbackClassName="bg-muted text-foreground"
      />
      <div className="grid flex-1 text-left text-sm leading-tight">
        <span className="truncate font-medium">{user.full_name}</span>
        <span className="truncate text-xs text-muted-foreground">{user.email}</span>
      </div>
    </>
  )
}

export function NavUser({
  user,
  versions,
  changelog,
}: {
  user: User
  versions: { web: VersionInfo; api: VersionInfo | null }
  changelog: Changelog
}) {
  const t = useT()
  const [aboutOpen, setAboutOpen] = useState(false)

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="rounded-bl-[1.5rem] px-2 data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <UserSummary user={user} />
              <ChevronsUpDown className="ml-auto size-4" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-md"
            side="top"
            align="start"
            sideOffset={4}
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2 px-1 py-1.5">
                <UserSummary user={user} />
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem asChild>
                <Link href="/settings">
                  <Settings />
                  {t("Settings")}
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setAboutOpen(true)}>
                <Info />
                {t("About Auto CRM")}
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => logout()}>
              <LogOut />
              {t("Log out")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <AboutDialog
          open={aboutOpen}
          onOpenChange={setAboutOpen}
          versions={versions}
          changelog={changelog}
        />
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
