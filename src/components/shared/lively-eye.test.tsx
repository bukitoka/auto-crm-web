import { act, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { LivelyEye } from "./lively-eye"

const mood = (container: HTMLElement) => container.querySelector("svg")?.getAttribute("data-mood")
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms))

describe("LivelyEye", () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it("gets bored, then sleepy, and wakes with a start", () => {
    const { container } = render(<LivelyEye face />)
    expect(mood(container)).toBeNull()
    wait(20_000)
    expect(mood(container)).toBe("bored")
    wait(25_000)
    expect(mood(container)).toBe("sleepy")

    fireEvent.pointerDown(window)
    expect(mood(container)).toBe("surprised")
    wait(900)
    expect(mood(container)).toBeNull()
  })

  it("reads along while you type", () => {
    const { container } = render(
      <>
        <LivelyEye face />
        <textarea aria-label="Message" />
      </>,
    )
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "a" })
    expect(mood(container)).toBe("reading")
  })

  it("does a different trick each time it is poked", () => {
    const { container } = render(<LivelyEye face pokeable />)
    const button = screen.getByRole("button", { name: "Poke the assistant" })
    fireEvent.click(button)
    expect(mood(container)).toBe("wink")
    fireEvent.click(button)
    expect(mood(container)).toBe("love")
  })
})
