import type { Metadata } from "next"
import type { ReactNode } from "react"
import { ImageUpload } from "@/components/shared/image-upload"
import { PageHeader } from "@/components/shared/page-header"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { getCurrentUser } from "@/features/auth/api"
import { ChatSettingsForm } from "@/features/chat/components/chat-settings"
import type { ChatSettings } from "@/features/chat/types"
import { CustomFieldSettings } from "@/features/custom-fields/components/custom-field-settings"
import type { CustomField } from "@/features/custom-fields/types"
import { listEmailTemplates } from "@/features/emails/actions"
import { EmailTemplates } from "@/features/emails/components/email-templates"
import { listPasskeys } from "@/features/passkeys/api"
import { PasskeySettings } from "@/features/passkeys/components/passkey-settings"
import { PasswordForm, ProfileForm } from "@/features/settings/components/account-forms"
import { ThemeSettings } from "@/features/settings/components/theme-settings"
import { WorkspaceSync } from "@/features/settings/components/workspace-sync"
import { removeMyAvatar, uploadMyAvatar } from "@/features/users/actions"
import { isSuperAdmin, roleLabel } from "@/features/users/roles"
import { apiFetch } from "@/lib/api-client"
import { formatDate } from "@/lib/format"
import { getT } from "@/lib/i18n/server"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT()
  return { title: t("Settings") }
}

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
  const t = await getT()
  const [user, passkeys] = await Promise.all([getCurrentUser(), listPasskeys()])
  const chat = isSuperAdmin(user) ? await apiFetch<ChatSettings>("/chat/settings") : null
  const templates = isSuperAdmin(user) ? null : await listEmailTemplates()
  const customFields = isSuperAdmin(user) ? await apiFetch<CustomField[]>("/custom-fields") : null

  return (
    <>
      <PageHeader
        art="settings"
        title={t("Settings")}
        description={t("Your profile and preferences.")}
      />
      <div className="w-full max-w-4xl divide-y">
        <Section id="settings-profile" title={t("Profile")} description={t("Your name and photo.")}>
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
                <Detail label={t("Role")}>
                  <Badge variant={isSuperAdmin(user) ? "default" : "secondary"}>
                    {roleLabel(user)}
                  </Badge>
                </Detail>
                <Detail label={t("Status")}>{user.is_active ? t("Active") : t("Inactive")}</Detail>
                <Detail label={t("Member since")}>{formatDate(user.created_at, t.locale)}</Detail>
              </dl>
            </CardContent>
          </Card>
        </Section>

        <Section
          id="settings-security"
          title={t("Sign-in and security")}
          description={t("Keep your account safe.")}
        >
          <Card>
            <CardHeader>
              <CardTitle>
                <h3>{t("Password")}</h3>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <PasswordForm />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>
                <h3>{t("Passkeys")}</h3>
              </CardTitle>
              <CardDescription>{t("Sign in without typing your password.")}</CardDescription>
            </CardHeader>
            <CardContent>
              <PasskeySettings passkeys={passkeys} />
            </CardContent>
          </Card>
        </Section>

        <Section
          id="settings-appearance"
          title={t("Appearance")}
          description={t("Choose how Auto CRM looks on this device.")}
        >
          <Card>
            <CardContent>
              <ThemeSettings />
            </CardContent>
          </Card>
        </Section>

        {chat ? (
          <Section
            id="settings-chat"
            title={t("Live chat")}
            description={t("A chat button for your website. Messages arrive in the Inbox.")}
          >
            <Card>
              <CardContent>
                <ChatSettingsForm settings={chat} />
              </CardContent>
            </Card>
          </Section>
        ) : null}

        {customFields ? (
          <Section
            id="settings-fields"
            title={t("Custom fields")}
            description={t("Extra details your team tracks on records.")}
          >
            <Card>
              <CardContent>
                <CustomFieldSettings fields={customFields} />
              </CardContent>
            </Card>
          </Section>
        ) : null}

        {templates?.ok ? (
          <Section
            id="settings-templates"
            title={t("Email templates")}
            description={t("Emails you write often.")}
          >
            <Card>
              <CardContent>
                <EmailTemplates templates={templates.data} />
              </CardContent>
            </Card>
          </Section>
        ) : null}

        {!isSuperAdmin(user) ? (
          <Section
            id="settings-connections"
            title={t("Connected accounts")}
            description={t("Bring in data from other services.")}
          >
            <WorkspaceSync params={await searchParams} />
          </Section>
        ) : null}
      </div>
    </>
  )
}
