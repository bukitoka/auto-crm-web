import { isPossiblePhoneNumber } from "libphonenumber-js"
import { z } from "zod"

/**
 * Input rules by kind of field, for forms and Server Actions. They mirror the API's
 * `app/shared/validation.py`, which is the one that enforces them.
 */

// Invisible characters that reorder or hide text (spoofing).
const HIDDEN = /[\u200b\u200e\u200f\u202a-\u202e\u2060\u2066-\u2069\ufeff]/
const CONTROL = /\p{Cc}/u
const CONTROL_EXCEPT_BREAKS = /(?![\n\r\t])\p{Cc}/u
const EMOJI = /[\u2300-\u23ff\u2600-\u27bf\u2b00-\u2bff]|\ufe0f|\u20e3|[\u{1f000}-\u{1faff}]/u
const SCRIPT =
  /<\s*\/?\s*(script|iframe|object|embed|frame|frameset|applet|meta|base|form)\b|<[a-z][^<>]*[\s/]on[a-z]+\s*=|\b(javascript|vbscript):(?=\S)/i
// The last characters are the typographic apostrophe and the zero-width joiners.
const NAME = /^(?:[\p{L}\p{M}\p{N} .,'()/\u2019-]|\u200c|\u200d)*$/u
const PHONE = /^(\+?[0-9() .-]+( ?(x|ext\.?) ?[0-9]{1,6})?)?$/i
const DOMAIN = /^((?:[\p{L}\p{N}][\p{L}\p{M}\p{N}-]{0,62}\.)+(?:\p{L}{2,63}|xn--[a-z0-9-]+))?$/iu

type Check = (value: string) => string | undefined

const HIDDEN_MESSAGE = "Remove the hidden or control characters"

export const singleLine: Check = (value) =>
  HIDDEN.test(value) || CONTROL.test(value) ? HIDDEN_MESSAGE : undefined

/** Titles, company names, subjects, tags: one line, no markup, no emoji. */
export const label: Check = (value) => {
  if (/[<>]/.test(value)) return "The characters < and > are not allowed"
  if (EMOJI.test(value)) return "Emoji are not allowed here"
  return singleLine(value)
}

export const personName: Check = (value) =>
  NAME.test(value) ? undefined : "Use letters, numbers, spaces and . , ' - ( ) / only"

/** Notes and message bodies: any language and emoji, but nothing executable. */
export const freeText: Check = (value) => {
  if (HIDDEN.test(value) || CONTROL_EXCEPT_BREAKS.test(value)) return HIDDEN_MESSAGE
  return SCRIPT.test(value) ? "Scripts and embedded HTML are not allowed" : undefined
}

export const phone: Check = (value) => {
  // What the phone field produces: it must be a whole number for its country.
  if (/^\+\d+$/.test(value) && !isPossiblePhoneNumber(value)) return "Enter a complete phone number"
  const digits = value.replace(/\D/g, "").length
  return value === "" || (PHONE.test(value) && digits >= 3)
    ? undefined
    : "Enter a phone number using digits, spaces, + ( ) - ."
}

export const domain: Check = (value) =>
  DOMAIN.test(value) ? undefined : "Enter a domain such as example.com"

/** An http(s) link; the API adds `https://` to a bare domain. */
export const website: Check = (value) => {
  if (value === "") return undefined
  const message = "Enter a web address such as https://example.com"
  if (/[\s<>"]/.test(value)) return message
  try {
    const url = new URL(value.includes("://") ? value : `https://${value}`)
    const web = url.protocol === "http:" || url.protocol === "https:"
    return web && url.hostname.includes(".") && !url.username ? undefined : message
  } catch {
    return message
  }
}

/** A trimmed string that passes `check`. Pass `required` to refuse a blank value. */
export function text(check: Check, max: number, required?: string) {
  const trimmed = z.string().trim()
  return (required ? trimmed.min(1, required) : trimmed)
    .max(max, `Use at most ${max} characters`)
    .superRefine((value, context) => {
      const message = check(value)
      if (message) context.addIssue({ code: "custom", message })
    })
}

function passwordProblem(value: string): string | undefined {
  if (value.length < 8) return "At least 8 characters"
  if (!/\p{L}/u.test(value) || !/\d/.test(value)) return "Use at least one letter and one number"
  return singleLine(value)
}

export const newPassword = z
  .string()
  .max(128)
  .superRefine((value, context) => {
    const message = passwordProblem(value)
    if (message) context.addIssue({ code: "custom", message })
  })

/** Comma-separated tags as typed in a form. */
export function tagsProblem(value: string): string | undefined {
  const tags = value
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean)
  if (tags.length > 20) return "Use at most 20 tags"
  if (tags.some((tag) => tag.length > 40)) return "Keep each tag under 40 characters"
  return tags.map(label).find(Boolean)
}
