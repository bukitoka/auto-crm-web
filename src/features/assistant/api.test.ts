import { revalidatePath } from "next/cache"
import { beforeEach, expect, it, vi } from "vitest"
import { apiFetch } from "@/lib/api-client"
import { getConversation, listConversations } from "./api"

vi.mock("@/lib/api-client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/api-client")>()),
  apiFetch: vi.fn(),
}))

const apiFetchMock = vi.mocked(apiFetch)

beforeEach(() => {
  apiFetchMock.mockReset().mockResolvedValue({ id: "x1" })
  vi.mocked(revalidatePath).mockClear()
})

it("reads the assistant's conversations", async () => {
  await listConversations()
  await listConversations({ search: "deal" })
  await getConversation("a1")

  expect(apiFetchMock).toHaveBeenCalledWith("/assistant/conversations", { query: { size: 50 } })
  expect(apiFetchMock).toHaveBeenLastCalledWith("/assistant/conversations/a1")
  expect(revalidatePath).not.toHaveBeenCalled()
})
