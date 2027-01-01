import { revalidatePath } from "next/cache"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { ApiError, apiFetch } from "@/lib/api-client"
import {
  createBillingDocument,
  deleteBillingDocument,
  invoiceQuote,
  setBillingStatus,
} from "./actions"
import type { NewDocument } from "./types"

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

const calls = [
  ["create", () => createBillingDocument({} as NewDocument), "/billing", "POST"],
  ["status", () => setBillingStatus("b1", "paid"), "/billing/b1", "PATCH"],
  ["invoice", () => invoiceQuote("b1"), "/billing/b1/invoice", "POST"],
  ["delete", () => deleteBillingDocument("b1"), "/billing/b1", "DELETE"],
] as const

describe.each(calls)("billing: %s", (_, run, path, method) => {
  it("calls the API and refreshes the deal pages", async () => {
    expect((await run()).ok).toBe(true)
    expect(apiFetchMock).toHaveBeenCalledWith(path, expect.objectContaining({ method }))
    expect(revalidatePath).toHaveBeenCalledWith("/deals", "layout")
  })

  it("refreshes nothing when refused", async () => {
    refuse()
    expect((await run()).ok).toBe(false)
    expect(revalidatePath).not.toHaveBeenCalled()
  })
})
