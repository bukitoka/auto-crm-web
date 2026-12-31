import { z } from "zod"
import { label, text } from "@/lib/validation"

export const passkeySchema = z.object({
  name: text(label, 50, "Name this passkey"),
  current_password: z.string().min(1, "Enter your current password").max(128),
})
export type PasskeyValues = z.infer<typeof passkeySchema>
