import { describe, expect, it } from "vitest"
import { toLocale, translate } from "."
import { id } from "./id"

describe("translate", () => {
  it("keeps English as written and translates Bahasa, filling placeholders", () => {
    expect(translate("en", "{count} deals", { count: 2 })).toBe("2 deals")
    expect(translate("id", "Page {page} of {pageCount}", { page: 1, pageCount: 3 })).toBe(
      "Halaman 1 dari 3",
    )
    expect(translate("id", "Not in the dictionary")).toBe("Not in the dictionary")
    expect(toLocale("fr")).toBe("en")
  })

  it("keeps the same placeholders in every translation", () => {
    const names = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort()
    for (const [english, bahasa] of Object.entries(id)) {
      expect(names(bahasa), english).toEqual(names(english))
    }
  })
})
