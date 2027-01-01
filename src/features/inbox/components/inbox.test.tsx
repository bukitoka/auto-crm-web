import { screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { getChat, listChats, markChatRead, replyChat } from "@/features/chat/actions"
import type { ChatConversation } from "@/features/chat/types"
import { renderWithUser } from "@/test/render"
import { Inbox } from "./inbox"

vi.mock("@/features/chat/actions", () => ({
  listChats: vi.fn(),
  getChat: vi.fn(),
  markChatRead: vi.fn(),
  replyChat: vi.fn(),
  updateChat: vi.fn(),
  saveVisitorAsContact: vi.fn(),
}))

const NOW = Date.now()
const chat: ChatConversation = {
  id: "live-1",
  visitor_name: "Jane Doe",
  visitor_email: "jane@example.com",
  page_url: "https://example.com/pricing",
  status: "open",
  assignee_id: null,
  assignee_name: null,
  contact_id: null,
  unread: 0,
  messages: [
    {
      id: "m1",
      sender: "visitor",
      body: "Is there a trial?",
      author: null,
      sent_at: new Date(NOW).toISOString(),
    },
  ],
}
const open = (name: RegExp) => screen.getByRole("button", { name })

function show(readOnly = false) {
  return renderWithUser(
    <Inbox
      me="Kim Tan"
      readOnly={readOnly}
      now={NOW}
      chats={[chat]}
      teammates={[{ id: "u1", full_name: "Kim Tan" }]}
    />,
  )
}

beforeEach(() => {
  vi.mocked(listChats).mockResolvedValue({ ok: true, data: [chat] })
  vi.mocked(getChat).mockResolvedValue({ ok: true, data: chat })
  vi.mocked(markChatRead).mockResolvedValue({ ok: true, data: chat })
  vi.mocked(replyChat).mockResolvedValue({ ok: true, data: chat })
})

describe("Inbox", () => {
  it("sends a reply to a website visitor through the API", async () => {
    const { user } = show()

    await user.click(open(/Jane Doe/))
    await user.type(screen.getByRole("textbox", { name: "Write a reply" }), "Yes, 14 days")
    await user.click(screen.getByRole("button", { name: "Send" }))

    expect(replyChat).toHaveBeenCalledWith("live-1", "Yes, 14 days", false)
  })

  it("keeps replies to sample conversations on the screen only", async () => {
    const { user } = show()

    await user.click(open(/Andi Saputra/))
    await user.type(screen.getByRole("textbox", { name: "Write a reply" }), "Bisa banget kak")
    await user.click(screen.getByRole("button", { name: "Send" }))

    // Once in the thread, once as the list's preview.
    expect(screen.getAllByText(/Bisa banget kak/)).toHaveLength(2)
    expect(replyChat).not.toHaveBeenCalled()
  })

  it("asks for a template once the reply window has closed", async () => {
    const { user } = show()

    await user.click(open(/Hendra Gunawan/))

    expect(screen.getByRole("status")).toHaveTextContent("approved template")
    expect(screen.queryByRole("textbox", { name: "Write a reply" })).not.toBeInTheDocument()
  })

  it("lets the super admin answer website chats, and nothing else", async () => {
    const { user } = show(true)

    await user.click(open(/Andi Saputra/))
    expect(screen.queryByRole("button", { name: "Send" })).not.toBeInTheDocument()

    await user.click(open(/Jane Doe/))
    expect(screen.getByRole("button", { name: "Send" })).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Add to contacts" })).not.toBeInTheDocument()
    expect(markChatRead).not.toHaveBeenCalled()
  })
})
