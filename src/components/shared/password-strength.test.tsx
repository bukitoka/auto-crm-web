import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { weakPasswordMessage } from "@/lib/password-strength"
import { PasswordStrength } from "./password-strength"

// Loading the dictionaries is slow, more so under coverage.
describe("PasswordStrength", { timeout: 30_000 }, () => {
  it("shows nothing before typing", () => {
    const { container } = render(<PasswordStrength password="" />)
    expect(container).toBeEmptyDOMElement()
  })

  it("calls out a common password", async () => {
    render(<PasswordStrength password="password1" />)
    expect(await screen.findByText(/weak/i, {}, { timeout: 20_000 })).toBeInTheDocument()
  })

  it("accepts unrelated words and refuses your own name", async () => {
    expect(await weakPasswordMessage("Kopi-tangga-hujan-47")).toBeNull()
    expect(await weakPasswordMessage("zebrowski2026", ["Quillan Zebrowski"])).toBeTruthy()
  })
})
