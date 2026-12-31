import { screen } from "@testing-library/react"
import { useState } from "react"
import { describe, expect, it } from "vitest"
import { renderWithUser } from "@/test/render"
import { accepts, filters, wholeNumber } from "./input-filter"

describe("filters", () => {
  it("keeps names in any language and drops symbols and emoji", () => {
    expect(filters.name("Zoë O'Brien-李 <b>@#$%😀")).toBe("Zoë O'Brien-李 b")
  })

  it("keeps punctuation in titles but no markup or emoji", () => {
    expect(filters.label("AT&T: Q3 <renewal> 🚀!")).toBe("AT&T: Q3 renewal !")
  })

  it("cleans the other kinds", () => {
    expect(filters.email("jane +x@acme.com 😀,")).toBe("jane+x@acme.com")
    expect(filters.domain("https://www.acme.com/about?x=1")).toBe("www.acme.com")
    expect(filters.url('https://a.com/<x> "y" 😀')).toBe("https://a.com/xy")
    expect(filters.currency("u$d1")).toBe("UD")
    expect(filters.amount("Rp 1,500.999.1")).toBe("1500.99")
  })
})

function Fields() {
  const [name, setName] = useState("")
  return (
    <>
      <input
        aria-label="Name"
        value={name}
        {...accepts("name")}
        onChange={(event) => setName(event.target.value)}
      />
      <output>{name}</output>
      <input aria-label="Hours" type="number" {...wholeNumber} />
    </>
  )
}

it("never lets a refused character reach the form", async () => {
  const { user } = renderWithUser(<Fields />)

  await user.type(screen.getByRole("textbox", { name: "Name" }), "Ja@ne😀!")
  await user.type(screen.getByRole("spinbutton", { name: "Hours" }), "-1e.2")

  expect(screen.getByRole("status")).toHaveTextContent("Jane")
  expect(screen.getByRole("spinbutton", { name: "Hours" })).toHaveValue(12)
})

it("refuses pasted text that is not a whole number", () => {
  const paste = (text: string) => {
    let refused = false
    wholeNumber.onPaste({
      clipboardData: { getData: () => text },
      preventDefault: () => {
        refused = true
      },
    } as never)
    return refused
  }

  expect(paste("12")).toBe(false)
  expect(paste("1.5e3")).toBe(true)
  expect(filters.name("क\u200dष")).toBe("क\u200dष")
})
