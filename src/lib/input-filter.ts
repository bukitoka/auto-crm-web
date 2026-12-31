import type { ClipboardEvent, FormEvent, KeyboardEvent } from "react"

/**
 * Stops characters that do not belong in a field from being typed or pasted.
 * The rules match `lib/validation.ts`, which still checks the result. Passwords are never filtered.
 */

const EMOJI = /[\u2300-\u23ff\u2600-\u27bf\u2b00-\u2bff]|\ufe0f|\u20e3|[\u{1f000}-\u{1faff}]/gu
const UNSEEN = /[\p{Cc}\u200b\u200e\u200f\u202a-\u202e\u2060\u2066-\u2069\ufeff]/gu

const plain = (value: string) => value.replace(EMOJI, "").replace(UNSEEN, "")

export const filters = {
  /** People's names. */
  name: (value: string) =>
    // Zero-width joiners stay: some scripts need them inside a name.
    value.replace(/[^\p{L}\p{M}\p{N} .,'()/\u2019-]/gu, (char) =>
      char === "\u200c" || char === "\u200d" ? char : "",
    ),
  /** Titles, company names, subjects, tags. */
  label: (value: string) => plain(value).replace(/[<>]/g, ""),
  email: (value: string) => value.replace(/[^A-Za-z0-9.!#$%&'*+/=?^_`{|}~@-]/g, ""),
  /** A pasted link is reduced to its domain. */
  domain: (value: string) =>
    value.replace(/^\s*https?:\/\/([^/]*).*$/i, "$1").replace(/[^\p{L}\p{M}\p{N}.-]/gu, ""),
  url: (value: string) => plain(value).replace(/[\s<>"]/g, ""),
  currency: (value: string) => value.replace(/[^A-Za-z]/g, "").toUpperCase(),
  /** Up to 12 digits and 2 decimals. */
  amount: (value: string) => {
    const [whole, ...rest] = value.replace(/[^\d.]/g, "").split(".")
    const digits = whole.slice(0, 12)
    return rest.length ? `${digits}.${rest.join("").slice(0, 2)}` : digits
  },
}

/** Spread onto an input. Runs before the field's own `onChange`, which then sees clean text. */
export function accepts(kind: keyof typeof filters) {
  return {
    onChangeCapture(event: FormEvent<HTMLInputElement>) {
      const input = event.currentTarget
      const clean = filters[kind](input.value)
      if (clean === input.value) return
      // Email inputs have no selection; elsewhere keep the caret where it was.
      const caret = input.selectionStart
      const removed = input.value.length - clean.length
      input.value = clean
      if (caret !== null) input.setSelectionRange(caret - removed, caret - removed)
    },
  }
}

/** For whole-number `type="number"` inputs, which otherwise take `e`, `+`, `-` and `.`. */
export const wholeNumber = {
  inputMode: "numeric" as const,
  onKeyDownCapture(event: KeyboardEvent) {
    if (["e", "E", "+", "-", "."].includes(event.key)) event.preventDefault()
  },
  onPaste(event: ClipboardEvent) {
    if (/\D/.test(event.clipboardData.getData("text").trim())) event.preventDefault()
  },
}
