import { revalidatePath } from "next/cache"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { apiFetch } from "@/lib/api-client"
import { loadChat, sendChat, startChat } from "./widget-actions"

vi.mock("@/lib/api-client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/api-client")>()),
  apiFetch: vi.fn(),
}))

const apiFetchMock = vi.mocked(apiFetch)

beforeEach(() => {
  apiFetchMock.mockReset().mockResolvedValue({ id: "x1" })
  vi.mocked(revalidatePath).mockClear()
})

const input = { name: "Jane", email: "", message: "Hi", page_url: "https://example.com/a" }

describe("website visitor actions", () => {
  it("starts a chat without a session", async () => {
    await startChat("key", input)

    expect(apiFetchMock).toHaveBeenCalledWith("/chat/public/key/conversations", {
      method: "POST",
      auth: false,
      body: { name: "Jane", email: null, message: "Hi", page_url: "https://example.com/a" },
    })
  })

  it("drops a page address that is not a website", async () => {
    await startChat("key", { ...input, email: "j@example.com", page_url: "javascript:1" })

    expect(apiFetchMock.mock.calls[0][1]?.body).toMatchObject({
      email: "j@example.com",
      page_url: null,
    })
  })

  it("reads and sends with the visitor's token", async () => {
    await loadChat("key", "token-1")
    await sendChat("key", "token-1", "Hello")

    const headers = { "X-Chat-Token": "token-1" }
    expect(apiFetchMock).toHaveBeenCalledWith("/chat/public/key/messages", {
      auth: false,
      headers,
    })
    expect(apiFetchMock).toHaveBeenCalledWith("/chat/public/key/messages", {
      method: "POST",
      auth: false,
      headers,
      body: { message: "Hello" },
    })
  })
})
