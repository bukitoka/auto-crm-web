import { screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { renderWithUser } from "@/test/render"
import { NotificationBell } from "./notification-bell"

describe("NotificationBell", () => {
  it("counts what is waiting and links to it", async () => {
    const { user } = renderWithUser(
      <NotificationBell items={[{ kind: "deal", id: "d1", title: "Pilot" }]} />,
    )

    await user.click(screen.getByRole("button", { name: "Notifications (1)" }))

    expect(screen.getByRole("link", { name: /Pilot/ })).toHaveAttribute("href", "/deals/d1")
  })
})
