"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"
import { type ActionResult, parseInput, runAction } from "@/lib/action-result"
import { apiFetch } from "@/lib/api-client"
import { type PasskeyValues, passkeySchema } from "./schemas"
import type { Passkey } from "./types"

const credentialSchema = z.record(z.string(), z.unknown())

export async function startPasskeyRegistration(
  values: PasskeyValues,
): Promise<ActionResult<PublicKeyCredentialCreationOptionsJSON>> {
  const parsed = parseInput(passkeySchema, values)
  if (!parsed.ok) return parsed
  return runAction(() =>
    apiFetch<PublicKeyCredentialCreationOptionsJSON>("/users/me/passkeys/options", {
      method: "POST",
      body: { current_password: parsed.data.current_password },
    }),
  )
}

export async function finishPasskeyRegistration(
  name: string,
  credential: unknown,
): Promise<ActionResult<Passkey>> {
  const parsed = parseInput(
    z.object({ name: passkeySchema.shape.name, credential: credentialSchema }),
    { name, credential },
  )
  if (!parsed.ok) return parsed
  const result = await runAction(() =>
    apiFetch<Passkey>("/users/me/passkeys", { method: "POST", body: parsed.data }),
  )
  if (result.ok) revalidatePath("/settings")
  return result
}

export async function removePasskey(id: string): Promise<ActionResult> {
  const parsed = parseInput(z.uuid(), id)
  if (!parsed.ok) return parsed
  const result = await runAction(() =>
    apiFetch<void>(`/users/me/passkeys/${parsed.data}`, { method: "DELETE" }),
  )
  if (result.ok) revalidatePath("/settings")
  return result
}
