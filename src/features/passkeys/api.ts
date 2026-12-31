import "server-only"
import { apiFetch } from "@/lib/api-client"
import type { Passkey } from "./types"

export const listPasskeys = () => apiFetch<Passkey[]>("/users/me/passkeys")
