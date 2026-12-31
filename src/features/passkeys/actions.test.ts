import { revalidatePath } from "next/cache"
import { describe, expect, it, vi } from "vitest"
import { apiFetch } from "@/lib/api-client"
import { finishPasskeyRegistration, removePasskey, startPasskeyRegistration } from "./actions"
import { listPasskeys } from "./api"

vi.mock("@/lib/api-client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/api-client")>()),
  apiFetch: vi.fn(),
}))

const apiFetchMock = vi.mocked(apiFetch)
const id = "01900000-0000-7000-8000-000000000000"

describe("passkey actions", () => {
  it("lists passkeys", async () => {
    await listPasskeys()
    expect(apiFetchMock).toHaveBeenCalledWith("/users/me/passkeys")
  })

  it("asks for options with the password only", async () => {
    apiFetchMock.mockResolvedValue({ challenge: "abc" })

    await startPasskeyRegistration({ name: "Phone", current_password: "secret" })

    expect(apiFetchMock).toHaveBeenCalledWith("/users/me/passkeys/options", {
      method: "POST",
      body: { current_password: "secret" },
    })
  })

  it("registers the device's answer and refreshes settings", async () => {
    apiFetchMock.mockResolvedValue({ id })

    await finishPasskeyRegistration("Phone", { id: "key" })

    expect(apiFetchMock).toHaveBeenCalledWith("/users/me/passkeys", {
      method: "POST",
      body: { name: "Phone", credential: { id: "key" } },
    })
    expect(revalidatePath).toHaveBeenCalledWith("/settings")
  })

  it("removes one", async () => {
    apiFetchMock.mockResolvedValue(undefined)

    expect((await removePasskey(id)).ok).toBe(true)
    expect(apiFetchMock).toHaveBeenCalledWith(`/users/me/passkeys/${id}`, { method: "DELETE" })
  })

  it("refuses bad input without calling the API", async () => {
    expect((await startPasskeyRegistration({ name: "", current_password: "x" })).ok).toBe(false)
    expect((await finishPasskeyRegistration("Phone", "nope")).ok).toBe(false)
    expect((await removePasskey("../users")).ok).toBe(false)
    expect(apiFetchMock).not.toHaveBeenCalled()
  })
})
