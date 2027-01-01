import { revalidatePath } from "next/cache"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { ApiError, apiFetch } from "@/lib/api-client"
import { importCompanies } from "./actions"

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

function csv() {
  const form = new FormData()
  form.set("file", new File(["name\nAcme"], "companies.csv", { type: "text/csv" }))
  return form
}

describe("importCompanies", () => {
  it("uploads the file and refreshes the list", async () => {
    expect((await importCompanies(csv())).ok).toBe(true)
    expect(apiFetchMock).toHaveBeenCalledWith(
      "/companies/import",
      expect.objectContaining({ method: "POST" }),
    )
    expect(revalidatePath).toHaveBeenCalledWith("/companies")
  })

  it("needs a file and refreshes nothing when refused", async () => {
    expect((await importCompanies(new FormData())).ok).toBe(false)
    refuse()
    expect((await importCompanies(csv())).ok).toBe(false)
    expect(revalidatePath).not.toHaveBeenCalled()
  })
})
