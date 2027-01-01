"use server"

import { revalidatePath } from "next/cache"
import type { TokenResponse } from "@/features/auth/types"
import { type ActionResult, parseInput, runAction } from "@/lib/action-result"
import { apiFetch } from "@/lib/api-client"
import { setSessionToken } from "@/lib/session"
import { parseImageUpload } from "@/lib/uploads"
import {
  type AdminCreateValues,
  type AdminEditValues,
  type AdminPasswordValues,
  adminCreateSchema,
  adminEditSchema,
  adminPasswordSchema,
  passwordChangeSchema,
  profileSchema,
} from "./schemas"
import type { User } from "./types"

export async function uploadMyAvatar(formData: FormData): Promise<ActionResult<User>> {
  const parsed = parseImageUpload(formData)
  if (!parsed.ok) return parsed

  const result = await runAction(() =>
    apiFetch<User>("/users/me/avatar", { method: "PUT", body: parsed.data }),
  )
  // The avatar appears in the sidebar and on owned records, so refresh every page.
  if (result.ok) revalidatePath("/", "layout")
  return result
}

export async function removeMyAvatar(): Promise<ActionResult<User>> {
  const result = await runAction(() => apiFetch<User>("/users/me/avatar", { method: "DELETE" }))
  if (result.ok) revalidatePath("/", "layout")
  return result
}

export async function updateMyProfile(values: { full_name: string }): Promise<ActionResult<User>> {
  const parsed = parseInput(profileSchema, values)
  if (!parsed.ok) return parsed

  const result = await runAction(() =>
    apiFetch<User>("/users/me", { method: "PATCH", body: parsed.data }),
  )
  if (result.ok) revalidatePath("/", "layout")
  return result
}

export async function changeMyPassword(values: {
  current_password: string
  password: string
  confirmation: string
}): Promise<ActionResult> {
  const parsed = parseInput(passwordChangeSchema, values)
  if (!parsed.ok) return parsed

  const { current_password, password } = parsed.data
  return runAction(async () => {
    // The API signs every other session out; keep this one with the new token.
    const { access_token } = await apiFetch<TokenResponse>("/users/me/password", {
      method: "PUT",
      body: { current_password, password },
    })
    await setSessionToken(access_token)
  })
}

/** Super admin: create an admin account. */
export async function createAdmin(values: AdminCreateValues): Promise<ActionResult<User>> {
  const parsed = parseInput(adminCreateSchema, values)
  if (!parsed.ok) return parsed

  const result = await runAction(() =>
    apiFetch<User>("/users", { method: "POST", body: parsed.data }),
  )
  if (result.ok) revalidatePath("/team")
  return result
}

/** Super admin: change an admin's name, email, password or on/off switch. */
export async function updateUser(
  id: string,
  changes: {
    full_name?: string
    email?: string
    password?: string
    is_active?: boolean
    monthly_target?: number
  },
): Promise<ActionResult<User>> {
  const result = await runAction(() =>
    apiFetch<User>(`/users/${id}`, { method: "PATCH", body: changes }),
  )
  if (result.ok) revalidatePath("/team")
  return result
}

/** Super admin: save the edit form. */
export async function updateAdmin(
  id: string,
  values: AdminEditValues,
): Promise<ActionResult<User>> {
  const parsed = parseInput(adminEditSchema, values)
  if (!parsed.ok) return parsed

  const { monthly_target, ...rest } = parsed.data
  if (monthly_target === undefined) return updateUser(id, rest)
  return updateUser(id, { ...rest, monthly_target: Number(monthly_target) })
}

/** Super admin: set a new password for an admin. It signs them out and removes their passkeys. */
export async function resetAdminPassword(
  id: string,
  values: AdminPasswordValues,
): Promise<ActionResult<User>> {
  const parsed = parseInput(adminPasswordSchema, values)
  if (!parsed.ok) return parsed

  return updateUser(id, parsed.data)
}
