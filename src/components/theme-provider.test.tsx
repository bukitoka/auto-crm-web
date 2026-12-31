import { render } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { ThemeProvider } from "./theme-provider"

describe("ThemeProvider", () => {
  it("does not leave a runnable script when drawn in the browser", () => {
    window.matchMedia ??= vi.fn().mockReturnValue({
      matches: false,
      addListener: vi.fn(),
      removeListener: vi.fn(),
    })
    const { container } = render(<ThemeProvider>content</ThemeProvider>)
    expect(container.querySelector("script")).toHaveAttribute("type", "application/json")
  })
})
