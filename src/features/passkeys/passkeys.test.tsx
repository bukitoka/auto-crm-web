import { screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { loginWithPasskey, startPasskeyLogin } from "@/features/auth/actions"
import { renderWithUser } from "@/test/render"
import { getPasskey, passkeyErrorMessage, passkeysSupported } from "./browser"
import { PasskeyLoginButton } from "./components/passkey-login"
import { passkeySchema } from "./schemas"

vi.mock("@/features/auth/actions", () => ({
  startPasskeyLogin: vi.fn(),
  loginWithPasskey: vi.fn(),
}))
vi.mock("./browser", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./browser")>()),
  getPasskey: vi.fn(),
  passkeysSupported: vi.fn(),
}))

afterEach(() => vi.clearAllMocks())

describe("PasskeyLoginButton", () => {
  it("stays hidden where passkeys do not work", () => {
    vi.mocked(passkeysSupported).mockReturnValue(false)
    const { container } = renderWithUser(<PasskeyLoginButton />)
    expect(container).toBeEmptyDOMElement()
  })

  it("asks the device and signs in with its answer", async () => {
    vi.mocked(passkeysSupported).mockReturnValue(true)
    vi.mocked(startPasskeyLogin).mockResolvedValue({ ok: true, data: { challenge: "abc" } })
    vi.mocked(getPasskey).mockResolvedValue({ id: "key-1" } as never)
    vi.mocked(loginWithPasskey).mockResolvedValue({ ok: true, data: undefined })
    const { user } = renderWithUser(<PasskeyLoginButton from="/deals" />)

    await user.click(screen.getByRole("button", { name: "Sign in with a passkey" }))

    await vi.waitFor(() => expect(loginWithPasskey).toHaveBeenCalledWith({ id: "key-1" }, "/deals"))
  })
})

it("stays quiet when the prompt is closed", () => {
  const closed = Object.assign(new Error(), { name: "NotAllowedError" })
  expect(passkeyErrorMessage(closed)).toBeNull()
  expect(passkeyErrorMessage(new Error())).toBeTruthy()
})

it("needs a name and the password to add one", () => {
  expect(passkeySchema.safeParse({ name: "", current_password: "" }).success).toBe(false)
  expect(passkeySchema.safeParse({ name: "Phone", current_password: "x" }).success).toBe(true)
})
