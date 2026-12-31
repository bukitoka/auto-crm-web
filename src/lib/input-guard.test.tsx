import { screen } from "@testing-library/react"
import { useState } from "react"
import { describe, expect, it } from "vitest"
import { Input } from "@/components/ui/input"
import { PasswordInput } from "@/components/ui/password-input"
import { renderWithUser } from "@/test/render"
import { guarded, guards } from "./input-guard"

describe("guards", () => {
  it("keeps names to letters of any language", () => {
    expect(guards.name("Zoë a/p O'Brien-李 Jr. (2) <b>@#😀")).toBe("Zoë a/p O'Brien-李 Jr.  b")
    expect(guards.name("क\u200dष")).toBe("क\u200dष")
  })

  it("keeps punctuation in titles but no markup or emoji", () => {
    expect(guards.text("AT&T: Q3 <renewal> 🚀!")).toBe("AT&T: Q3 renewal !")
    expect(guards.multiline("Hi 👋\n\u202ethere")).toBe("Hi 👋\nthere")
  })

  it("cleans the other kinds", () => {
    expect(guards.email("jane +x!#@acme.com 😀,")).toBe("jane+x@acme.com")
    expect(guards.phone("+62 812-ab (3)")).toBe("+62 812- (3)")
    expect(guards.domain("https://www.acme.com/about?x=1")).toBe("www.acme.com")
    expect(guards.url('https://a.com/<x> "y" 😀')).toBe("https://a.com/xy")
    expect(guards.currency("u$d1")).toBe("UD")
    expect(guards.amount("Rp 1,500.999.1")).toBe("1500.99")
  })
})

function Fields() {
  const [name, setName] = useState("")
  return (
    <>
      <Input
        aria-label="Name"
        guard="name"
        value={name}
        onChange={(event) => setName(event.target.value)}
      />
      <output>{name}</output>
      <Input aria-label="Email" type="email" />
      <Input aria-label="Hours" type="number" />
      <PasswordInput aria-label="Secret" />
    </>
  )
}

it("guards inputs by itself and never touches a password", async () => {
  const { user } = renderWithUser(<Fields />)

  await user.type(screen.getByRole("textbox", { name: "Name" }), "Ja@n3e😀!")
  await user.type(screen.getByRole("textbox", { name: "Email" }), "a b!@c.d")
  await user.type(screen.getByRole("spinbutton", { name: "Hours" }), "-1e.2")
  await user.click(screen.getByRole("button", { name: "Show password" }))
  await user.type(screen.getByLabelText("Secret"), "p<>😀 1!")

  expect(screen.getByRole("status")).toHaveTextContent("Jane")
  expect(screen.getByRole("textbox", { name: "Email" })).toHaveValue("ab@c.d")
  expect(screen.getByRole("spinbutton", { name: "Hours" })).toHaveValue(12)
  expect(screen.getByLabelText("Secret")).toHaveValue("p<>😀 1!")
})

it("refuses pasted text that is not a whole number", () => {
  const paste = (text: string) => {
    let refused = false
    guarded<HTMLInputElement>("integer", {}).onPaste?.({
      clipboardData: { getData: () => text },
      preventDefault: () => {
        refused = true
      },
    } as never)
    return refused
  }

  expect(paste("12")).toBe(false)
  expect(paste("1.5e3")).toBe(true)
})
