import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { LivelyEye } from "@/components/shared/lively-eye"
import { getSetupStatus } from "@/features/auth/api"
import { LoginForm } from "@/features/auth/components/login-form"
import { getParam } from "@/lib/search-params"

export const metadata: Metadata = { title: "Log in" }

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  // A brand-new install has nobody to log in as: create the super admin first.
  if ((await getSetupStatus()).needs_setup) redirect("/setup")
  const params = await searchParams
  return (
    <>
      {/* The side panel already shows the assistant, so this is for screens without it. */}
      <div className="mb-6 flex justify-center lg:hidden">
        <LivelyEye face pokeable className="size-20" />
      </div>
      <LoginForm from={getParam(params, "from")} expired={getParam(params, "expired") === "1"} />
    </>
  )
}
