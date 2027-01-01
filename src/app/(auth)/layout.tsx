import Link from "next/link"
import { LanguageToggle } from "@/components/layout/language-toggle"
import { ThemeToggle } from "@/components/layout/theme-toggle"
import { Brand } from "@/components/shared/brand"
import { AuthIllustration } from "@/features/auth/components/auth-illustration"
import { getT } from "@/lib/i18n/server"

export default async function AuthLayout({ children }: LayoutProps<"/">) {
  const t = await getT()
  return (
    <main className="grid min-h-svh bg-background text-foreground lg:grid-cols-2">
      <section
        className="m-6 hidden h-[calc(100svh-3rem)] flex-col overflow-hidden rounded-4xl bg-brand-900 p-10 text-brand-50 lg:sticky lg:top-6 lg:flex xl:p-12"
        aria-label={t("About Auto CRM")}
      >
        <Link
          href="/login"
          aria-label={t("Auto CRM home")}
          className="w-fit rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-brand-200"
        >
          <Brand className="text-brand-50 [&_svg]:text-brand-50" />
        </Link>
        <AuthIllustration className="mx-auto min-h-0 w-full max-w-xl flex-1 py-6" />
        <p className="max-w-md text-4xl font-medium tracking-tight text-balance xl:text-5xl">
          {t("Contacts, deals, and follow-ups in one workspace.")}
        </p>
      </section>
      <section
        className="flex min-h-svh min-w-0 flex-col px-6 sm:px-10 xl:px-16"
        aria-label={t("Workspace access")}
      >
        <header className="flex min-h-20 items-center justify-between gap-4 py-6">
          <Link
            href="/login"
            aria-label={t("Auto CRM home")}
            className="rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
          >
            <Brand />
          </Link>
          <div className="ml-auto flex items-center gap-2">
            <LanguageToggle />
            <ThemeToggle />
          </div>
        </header>
        <div className="flex flex-1 items-center justify-center pt-8 pb-20 sm:py-16">
          <div className="w-full max-w-sm">{children}</div>
        </div>
      </section>
    </main>
  )
}
