import { describe, expect, it } from "vitest"
import {
  domain,
  freeText,
  label,
  newPassword,
  personName,
  phone,
  tagsProblem,
  website,
} from "./validation"

describe("input rules", () => {
  it.each([
    [personName, ["Siti Nur'aini", "a/p Raj", "José", "Nguyễn Thị Minh"]],
    [label, ["AT&T", "Q3 renewal: 20% off!"]],
    [freeText, ["Margin < 5% 👍\nJavaScript: yes"]],
    [phone, ["", "+62 (812) 34-5", "555-0100 ext. 12"]],
    [domain, ["", "example.co.id"]],
    [website, ["", "example.com", "https://example.com/a?b=1"]],
  ])("accepts ordinary values", (check, values) => {
    for (const value of values) expect(check(value), value).toBeUndefined()
  })

  it.each([
    [personName, ["<b>Sam</b>", "Sam 😀", "Sam; DROP", "Sam2", "Ananya (Annie)"]],
    [label, ["Acme 🚀", "<i>", "two\nlines", "spoof\u202egnp"]],
    [freeText, ["<script>x</script>", "<img src=x onerror=alert(1)>", "javascript:alert(1)"]],
    [phone, ["call me", "12"]],
    [domain, ["not a domain", "https://example.com"]],
    [website, ["javascript:alert(1)", "ftp://example.com", "https://a:b@example.com"]],
  ])("refuses unsafe or wrong values", (check, values) => {
    for (const value of values) expect(check(value), value).toBeTruthy()
  })

  it("wants a letter and a number in a new password", () => {
    expect(newPassword.safeParse("abcdefg1").success).toBe(true)
    for (const value of ["short1", "onlyletters", "12345678"]) {
      expect(newPassword.safeParse(value).success, value).toBe(false)
    }
  })

  it("limits tags", () => {
    expect(tagsProblem("vip, hot")).toBeUndefined()
    expect(tagsProblem("x".repeat(41))).toBeTruthy()
    expect(tagsProblem("ok, 🔥")).toBeTruthy()
  })
})
