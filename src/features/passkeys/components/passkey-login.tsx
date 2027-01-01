"use client"

import { Fingerprint } from "lucide-react"
import { useEffect, useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { loginWithPasskey, startPasskeyLogin } from "@/features/auth/actions"
import { useT } from "@/lib/i18n/client"
import { toastResult } from "@/lib/toast-result"
import { getPasskey, passkeyErrorMessage, passkeysSupported } from "../browser"

export function PasskeyLoginButton({ from }: { from?: string }) {
  const t = useT()
  const [supported, setSupported] = useState(false)
  const [isPending, startTransition] = useTransition()

  useEffect(() => setSupported(passkeysSupported()), [])
  if (!supported) return null

  function signIn() {
    startTransition(async () => {
      const options = await startPasskeyLogin()
      if (!options.ok) {
        toastResult(options)
        return
      }
      let credential: unknown
      try {
        credential = await getPasskey(options.data)
      } catch (error) {
        const message = passkeyErrorMessage(error)
        if (message) toastResult({ ok: false, error: message })
        return
      }
      // On success the action redirects; a result comes back only on failure.
      toastResult(await loginWithPasskey(credential, from))
    })
  }

  return (
    <Button type="button" variant="outline" size="lg" onClick={signIn} disabled={isPending}>
      {isPending ? <Spinner /> : <Fingerprint aria-hidden />}
      {t("Sign in with a passkey")}
    </Button>
  )
}
