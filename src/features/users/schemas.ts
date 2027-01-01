import { z } from "zod"
import { newPassword, personName, text } from "@/lib/validation"

export const adminCreateSchema = z.object({
  full_name: text(personName, 200, "Name is required"),
  email: z.email("Enter a valid email"),
  password: newPassword,
})
export type AdminCreateValues = z.infer<typeof adminCreateSchema>

export const adminEditSchema = adminCreateSchema.pick({ full_name: true, email: true }).extend({
  /** Empty removes the target. */
  monthly_target: z
    .string()
    .trim()
    .regex(/^(\d{1,12}(\.\d{1,2})?)?$/, "Enter an amount")
    .optional(),
})
export type AdminEditValues = z.infer<typeof adminEditSchema>

export const adminPasswordSchema = adminCreateSchema.pick({ password: true })
export type AdminPasswordValues = z.infer<typeof adminPasswordSchema>

export const emptyAdminForm: AdminCreateValues = { full_name: "", email: "", password: "" }

export const profileSchema = adminCreateSchema.pick({ full_name: true })
export type ProfileValues = z.infer<typeof profileSchema>

export const passwordChangeSchema = z
  .object({
    current_password: z.string().min(1, "Enter your current password").max(128),
    password: adminCreateSchema.shape.password,
    confirmation: z.string(),
  })
  .refine(({ password, confirmation }) => password === confirmation, {
    path: ["confirmation"],
    message: "Passwords must match",
  })
export type PasswordChangeValues = z.infer<typeof passwordChangeSchema>
