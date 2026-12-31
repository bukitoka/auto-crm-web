import type { Metadata } from "next"
import type { ReactNode } from "react"
import { ImageUpload } from "@/components/shared/image-upload"
import { PageHeader } from "@/components/shared/page-header"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { getCurrentUser } from "@/features/auth/api"
import { listPasskeys } from "@/features/passkeys/api"
import { PasskeySettings } from "@/features/passkeys/components/passkey-settings"
import { PasswordForm, ProfileForm } from "@/features/settings/components/account-forms"
import { ThemeSettings } from "@/features/settings/components/theme-settings"
import { WorkspaceSync } from "@/features/settings/components/workspace-sync"
import { removeMyAvatar, uploadMyAvatar } from "@/features/users/actions"
import { isSuperAdmin, roleLabel } from "@/features/users/roles"
import { formatDate } from "@/lib/format"

export const metadata: Metadata = { title: "Settings" }

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-1">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-sm font-medium">{children}</dd>
    </div>
  )
}

/** One topic per row: what it is on the left, its controls on the right. */
function Section({
  id,
  title,
  description,
  children,
}: {
  id: string
  title: string
  description: string
  children: ReactNode
}) {
  return (
    <section
      aria-labelledby={id}
      className="grid gap-4 py-8 first:pt-0 last:pb-0 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-8"
    >
      <div className="space-y-1">
        <h2 id={id} className="font-heading text-lg font-semibold">
          {title}
        </h2>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="grid min-w-0 gap-4">{children}</div>
    </section>
  )
}

export default async function SettingsPage({ searchParams }: PageProps<"/settings">) {
  const [user, passkeys] = await Promise.all([getCurrentUser(), listPasskeys()])

  return (
    <>
      <PageHeader art="settings" title="Settings" description="Your profile and preferences." />
      <div className="w-full max-w-4xl divide-y">
        <Section id="settings-profile" title="Profile" description="Your name and photo.">
          <Card>
            <CardContent className="space-y-6">
              <ImageUpload
                name={user.full_name}
                src={user.avatar_url}
                onUpload={uploadMyAvatar}
                onRemove={removeMyAvatar}
              />
              <ProfileForm key={user.full_name} name={user.full_name} email={user.email} />
              <dl className="grid grid-cols-1 gap-4 border-t pt-4 min-[420px]:grid-cols-3">
                <Detail label="Role">
                  <Badge variant={isSuperAdmin(user) ? "default" : "secondary"}>
                    {roleLabel(user)}
                  </Badge>
                </Detail>
                <Detail label="Status">{user.is_active ? "Active" : "Inactive"}</Detail>
                <Detail label="Member since">{formatDate(user.created_at)}</Detail>
              </dl>
            </CardContent>
          </Card>
        </Section>

        <Section
          id="settings-security"
          title="Sign-in and security"
          description="Keep your account safe."
        >
          <Card>
            <CardHeader>
              <CardTitle>
                <h3>Password</h3>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <PasswordForm />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>
                <h3>Passkeys</h3>
              </CardTitle>
              <CardDescription>Sign in without typing your password.</CardDescription>
            </CardHeader>
            <CardContent>
              <PasskeySettings passkeys={passkeys} />
            </CardContent>
          </Card>
        </Section>

        <Section
          id="settings-appearance"
          title="Appearance"
          description="Choose how Auto CRM looks on this device."
        >
          <Card>
            <CardContent>
              <ThemeSettings />
            </CardContent>
          </Card>
        </Section>

        {!isSuperAdmin(user) ? (
          <Section
            id="settings-connections"
            title="Connected accounts"
            description="Bring in data from other services."
          >
            <WorkspaceSync params={await searchParams} />
          </Section>
        ) : null}
      </div>
    </>
  )
}
