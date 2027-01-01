import { describe, expect, it } from "vitest"
import { addMessage, filterConversations, replyWindowClosed, timeAgo } from "./inbox"
import { sampleConversations } from "./sample-data"

const NOW = Date.UTC(2027, 0, 1, 12)
const all = sampleConversations(NOW, "Me")
const byId = (id: string) => all.find((item) => item.id === id) ?? all[0]
const ids = (filters: Partial<Parameters<typeof filterConversations>[1]>) =>
  filterConversations(
    all,
    { view: "all", status: "open", channel: "", search: "", ...filters },
    "Me",
  ).map((item) => item.id)

describe("filterConversations", () => {
  it("puts the newest message first", () => {
    expect(ids({})).toEqual(["c1", "c2", "c4"])
  })

  it("narrows by owner, channel, status and words", () => {
    expect(ids({ view: "mine" })).toEqual(["c1", "c4"])
    expect(ids({ view: "unassigned" })).toEqual(["c2"])
    expect(ids({ channel: "instagram" })).toEqual(["c2"])
    expect(ids({ status: "closed" })).toEqual(["c5"])
    expect(ids({ search: "kopi" })).toEqual(["c2"])
  })
})

it("closes the reply window a day after the customer last wrote, except on live chat", () => {
  expect(replyWindowClosed(byId("c1"), NOW)).toBe(false)
  expect(replyWindowClosed(byId("c4"), NOW)).toBe(true)
  const website = { ...byId("c1"), channel: "livechat" as const }
  expect(replyWindowClosed(website, NOW + 7 * 24 * 60 * 60 * 1000)).toBe(false)
})

it("takes an unassigned conversation on the first reply, but not on a note", () => {
  const message = { id: "n", text: "Halo", at: NOW, author: "Me" }
  expect(addMessage(byId("c2"), { ...message, from: "note" }).assignee).toBeNull()
  expect(addMessage(byId("c2"), { ...message, from: "us" }).assignee).toBe("Me")
})

it("shortens how long ago something was", () => {
  expect([0, 5, 180, 2880].map((m) => timeAgo(NOW - m * 60_000, NOW))).toEqual([
    "now",
    "5m",
    "3h",
    "2d",
  ])
})
