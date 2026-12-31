import type { ChangeEvent, ClipboardEvent, KeyboardEvent } from "react"

/**
 * The input guard: what each kind of field lets you type or paste. `Input` and `Textarea`
 * apply it on their own, so a new field is covered without extra code. The rules agree with
 * `lib/validation.ts`, which still checks the result. Passwords are never guarded.
 */

const EMOJI = /[\u2300-\u23ff\u2600-\u27bf\u2b00-\u2bff]|\ufe0f|\u20e3|[\u{1f000}-\u{1faff}]/gu
const UNSEEN = /[\p{Cc}\u200b\u200e\u200f\u202a-\u202e\u2060\u2066-\u2069\ufeff]/gu
const UNSEEN_EXCEPT_BREAKS =
  /(?![\n\r\t])[\p{Cc}\u200b\u200e\u200f\u202a-\u202e\u2060\u2066-\u2069\ufeff]/gu

const plain = (value: string) => value.replace(EMOJI, "").replace(UNSEEN, "")

export const guards = {
  /** People's names: letters of any language, space, and the . ' - / that names use. */
  name: (value: string) =>
    // Zero-width joiners stay: some scripts need them inside a name.
    value.replace(/[^\p{L}\p{M} .'/\u2019-]/gu, (char) =>
      char === "\u200c" || char === "\u200d" ? char : "",
    ),
  /** The default for one-line text: titles, companies, subjects, tags, searches. */
  text: (value: string) => plain(value).replace(/[<>]/g, ""),
  /** The default for text areas. Emoji are fine in prose. */
  multiline: (value: string) => value.replace(UNSEEN_EXCEPT_BREAKS, ""),
  email: (value: string) => value.replace(/[^A-Za-z0-9._%+'@-]/g, ""),
  /** Digits, plus the `+` and spacing a formatted number has. */
  phone: (value: string) => value.replace(/[^\d+ ()-]/g, ""),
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
  integer: (value: string) => value.replace(/\D/g, ""),
}

export type Guard = keyof typeof guards

/** The guard an input gets from its `type`; types not listed (password, file, …) get none. */
const byType: Partial<Record<string, Guard>> = {
  text: "text",
  search: "text",
  email: "email",
  tel: "phone",
  url: "url",
  number: "integer",
}

export const guardFor = (type = "text") => byType[type]

type Field = HTMLInputElement | HTMLTextAreaElement

type Handlers<E extends Field> = {
  onChangeCapture?: (event: ChangeEvent<E>) => void
  onKeyDown?: (event: KeyboardEvent<E>) => void
  onPaste?: (event: ClipboardEvent<E>) => void
}

/** The handlers that enforce `guard`, running before the field's own. */
export function guarded<E extends Field>(guard: Guard | false | undefined, own: Handlers<E>) {
  if (!guard) return own
  return {
    onChangeCapture(event: ChangeEvent<E>) {
      const input = event.currentTarget
      const clean = guards[guard](input.value)
      if (clean !== input.value) {
        // Email and number inputs have no selection; elsewhere the caret stays put.
        const caret = input.selectionStart
        const removed = input.value.length - clean.length
        input.value = clean
        if (caret !== null) input.setSelectionRange(caret - removed, caret - removed)
      }
      own.onChangeCapture?.(event)
    },
    // A number input reports "" while it holds `1e`, so these keys are stopped up front.
    onKeyDown(event: KeyboardEvent<E>) {
      if (guard === "integer" && ["e", "E", "+", "-", "."].includes(event.key)) {
        event.preventDefault()
      }
      own.onKeyDown?.(event)
    },
    onPaste(event: ClipboardEvent<E>) {
      if (guard === "integer" && /\D/.test(event.clipboardData.getData("text").trim())) {
        event.preventDefault()
      }
      own.onPaste?.(event)
    },
  }
}
