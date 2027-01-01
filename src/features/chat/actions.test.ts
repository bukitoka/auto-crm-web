import { revalidatePath } from "next/cache"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { ApiError, apiFetch } from "@/lib/api-client"
import {
  getChat,
  listChats,
  markChatRead,
  replyChat,
  saveChatSettings,
  saveVisitorAsContact,
  updateChat,
} from "./actions"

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

const settings = {
  enabled: true,
  title: "Chat",
  greeting: "Hi",
  language: "en" as const,
  allowed_domains: ["example.com"],
}
const calls = [
  ["list", () => listChats(), "/chat/conversations", "GET"],
  ["open", () => getChat("c1"), "/chat/conversations/c1", "GET"],
  ["read", () => markChatRead("c1"), "/chat/conversations/c1/read", "POST"],
  ["reply", () => replyChat("c1", "Hi", false), "/chat/conversations/c1/messages", "POST"],
  ["update", () => updateChat("c1", { status: "closed" }), "/chat/conversations/c1", "PATCH"],
  ["contact", () => saveVisitorAsContact("c1"), "/chat/conversations/c1/contact", "POST"],
  ["settings", () => saveChatSettings(settings), "/chat/settings", "PUT"],
] as const

describe.each(calls)("chat: %s", (_, run, path, method) => {
  it("calls the API", async () => {
    expect((await run()).ok).toBe(true)
    expect(apiFetchMock).toHaveBeenCalledWith(path, expect.objectContaining({ method }))
  })

  it("reports a refusal and refreshes nothing", async () => {
    refuse()
    expect(await run()).toMatchObject({ ok: false, error: "Not allowed" })
    expect(revalidatePath).not.toHaveBeenCalled()
  })
})

it("refreshes the pages that show what changed", async () => {
  await saveVisitorAsContact("c1")
  await saveChatSettings(settings)

  expect(revalidatePath).toHaveBeenCalledWith("/contacts")
  expect(revalidatePath).toHaveBeenCalledWith("/settings")
})
