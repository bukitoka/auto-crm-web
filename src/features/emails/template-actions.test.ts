import { revalidatePath } from "next/cache"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { ApiError, apiFetch } from "@/lib/api-client"
import { deleteEmailTemplate, listEmailTemplates, saveEmailTemplate, sendEmail } from "./actions"

vi.mock("@/lib/api-client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/api-client")>()),
  apiFetch: vi.fn(),
}))

const apiFetchMock = vi.mocked(apiFetch)

beforeEach(() => {
  apiFetchMock.mockReset().mockResolvedValue({ id: "x1" })
  vi.mocked(revalidatePath).mockClear()
})

const refuse = () => apiFetchMock.mockRejectedValue(new ApiError(403, "Not allowed"))

const template = { name: "Hello", subject: "Hi", body: "Text" }

describe("email templates", () => {
  it("lists, creates, replaces and deletes", async () => {
    await listEmailTemplates()
    await saveEmailTemplate(null, template)
    await saveEmailTemplate("t1", template)
    await deleteEmailTemplate("t1")

    expect(apiFetchMock.mock.calls.map(([path, options]) => [path, options?.method])).toEqual([
      ["/emails/templates", undefined],
      ["/emails/templates", "POST"],
      ["/emails/templates/t1", "PUT"],
      ["/emails/templates/t1", "DELETE"],
    ])
    expect(revalidatePath).toHaveBeenCalledTimes(3)
  })

  it("validates and refreshes nothing when refused", async () => {
    expect((await saveEmailTemplate(null, { ...template, name: "" })).ok).toBe(false)
    refuse()
    expect((await saveEmailTemplate(null, template)).ok).toBe(false)
    expect((await deleteEmailTemplate("t1")).ok).toBe(false)
    expect(revalidatePath).not.toHaveBeenCalled()
  })

  it("logs an email sent from a deal on that deal too", async () => {
    await sendEmail("c1", { subject: "Hi", body: "Text", deal_id: "d1" })

    expect(revalidatePath).toHaveBeenCalledWith("/deals/d1")
  })
})
