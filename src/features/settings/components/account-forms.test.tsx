import { screen, waitFor } from "@testing-library/react"
import { beforeEach, expect, it, vi } from "vitest"
import { changeMyPassword, updateMyProfile } from "@/features/users/actions"
import { renderWithUser } from "@/test/render"
import { PasswordForm, ProfileForm } from "./account-forms"

vi.mock("@/features/users/actions", () => ({
  changeMyPassword: vi.fn(),
  updateMyProfile: vi.fn(),
}))

beforeEach(() => vi.clearAllMocks())

vi.mock("@/lib/password-strength", () => ({
  weakPasswordMessage: vi.fn(async () => null),
  estimatePassword: vi.fn(async () => ({ score: 4, crackTime: "centuries" })),
}))

it("saves a trimmed name and rejects a blank one under the field", async () => {
  vi.mocked(updateMyProfile).mockResolvedValue({ ok: false, error: "Nope" })
  const { user } = renderWithUser(<ProfileForm name="Alex" email="alex@example.com" />)
  const name = screen.getByLabelText("Full name")
  await user.clear(name)
  await user.type(name, "   ")
  await user.click(screen.getByRole("button", { name: "Save name" }))
  expect(await screen.findByRole("alert")).toHaveTextContent("Name is required")
  expect(updateMyProfile).not.toHaveBeenCalled()
  await user.clear(name)
  await user.type(name, " Alex Admin ")
  await user.click(screen.getByRole("button", { name: "Save name" }))
  await waitFor(() => expect(updateMyProfile).toHaveBeenCalledWith({ full_name: "Alex Admin" }))
})

it("shows a password mismatch under the field, then clears the form on success", async () => {
  vi.mocked(changeMyPassword).mockResolvedValue({ ok: true, data: undefined })
  const { user } = renderWithUser(<PasswordForm />)
  const confirmation = screen.getByLabelText("Confirm new password")
  await user.type(screen.getByLabelText("Current password"), "old-password")
  await user.type(screen.getByLabelText("New password"), "Kopi-tangga-hujan-47")
  await user.type(confirmation, "Kopi-tangga-hujan-48")
  await user.click(screen.getByRole("button", { name: "Change password" }))
  expect(await screen.findByRole("alert")).toHaveTextContent("Passwords must match")
  expect(changeMyPassword).not.toHaveBeenCalled()
  await user.clear(confirmation)
  await user.type(confirmation, "Kopi-tangga-hujan-47")
  await user.click(screen.getByRole("button", { name: "Change password" }))
  await waitFor(() => expect(screen.getByLabelText("Current password")).toHaveValue(""))
})
