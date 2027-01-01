import { revalidatePath } from "next/cache"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { ApiError, apiFetch } from "@/lib/api-client"
import { bulkContacts } from "./actions"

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

describe("bulkContacts", () => {
  it("sends the chosen records and refreshes", async () => {
    expect((await bulkContacts(["c1"], { action: "delete" })).ok).toBe(true)
    expect(apiFetchMock).toHaveBeenCalledWith("/contacts/bulk", {
      method: "POST",
      body: { ids: ["c1"], action: "delete" },
    })
    expect(revalidatePath).toHaveBeenCalled()
  })

  it("refreshes nothing when refused", async () => {
    refuse()
    expect((await bulkContacts(["c1"], { action: "delete" })).ok).toBe(false)
    expect(revalidatePath).not.toHaveBeenCalled()
  })
})
