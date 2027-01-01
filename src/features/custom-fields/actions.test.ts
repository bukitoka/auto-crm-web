import { revalidatePath } from "next/cache"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { ApiError, apiFetch } from "@/lib/api-client"
import { createCustomField, deleteCustomField, saveCustomValues } from "./actions"
import type { Entity } from "./types"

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
  [
    "create",
    () => createCustomField({ entity: "deal", label: "Size", type: "text", options: [] }),
    "/custom-fields",
    "/settings",
  ],
  ["delete", () => deleteCustomField("f1"), "/custom-fields/f1", "/settings"],
  [
    "save values",
    () => saveCustomValues("company", "c1", { f1: "big" }),
    "/custom-fields/values/company/c1",
    "/companies/c1",
  ],
] as const

describe.each(calls)("custom fields: %s", (_, run, path, page) => {
  it("calls the API and refreshes the page", async () => {
    expect((await run()).ok).toBe(true)
    expect(apiFetchMock).toHaveBeenCalledWith(path, expect.anything())
    expect(revalidatePath).toHaveBeenCalledWith(page)
  })

  it("refreshes nothing when refused", async () => {
    refuse()
    expect((await run()).ok).toBe(false)
    expect(revalidatePath).not.toHaveBeenCalled()
  })
})

it("rejects an unknown kind of record without calling the API", async () => {
  expect((await saveCustomValues("user" as Entity, "u1", {})).ok).toBe(false)
  expect(apiFetchMock).not.toHaveBeenCalled()
})
