import { z } from "zod"
import { newPassword, personName, text } from "@/lib/validation"

export const loginSchema = z.object({
  email: z.email("Enter a valid email"),
  password: z.string().min(1, "Password is required").max(128),
})
export type LoginValues = z.infer<typeof loginSchema>

export const setupSchema = z
  .object({
    full_name: text(personName, 200, "Name is required"),
    email: z.email("Enter a valid email"),
    password: newPassword,
    confirm_password: z.string(),
  })
  .refine((values) => values.password === values.confirm_password, {
    message: "Passwords do not match",
    path: ["confirm_password"],
  })
export type SetupValues = z.infer<typeof setupSchema>

export const forgotPasswordSchema = z.object({
  email: z.email("Enter a valid email"),
})
export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>

export const resetPasswordSchema = z
  .object({
    password: newPassword,
    confirm_password: z.string(),
  })
  .refine((values) => values.password === values.confirm_password, {
    message: "Passwords do not match",
    path: ["confirm_password"],
  })
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>
