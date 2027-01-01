import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { getSetupStatus } from "@/features/auth/api"
import { SetupForm } from "@/features/auth/components/setup-form"
import { getT } from "@/lib/i18n/server"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT()
  return { title: t("Set up your workspace") }
}

export default async function SetupPage() {
  if (!(await getSetupStatus()).needs_setup) redirect("/login")
  return <SetupForm />
}
