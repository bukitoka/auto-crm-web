import { parsePhoneNumberFromString } from "libphonenumber-js"

/** Country preselected in the phone field, and assumed for numbers saved without a code. */
export const DEFAULT_COUNTRY = "ID"

/** `+628123456789` → `+62 812 3456 789`. Anything else is shown as saved. */
export function formatPhone(value: string) {
  if (!value.startsWith("+") || /x|ext/i.test(value)) return value
  return parsePhoneNumberFromString(value)?.formatInternational() ?? value
}

/** The E.164 form the phone field edits, or `""` when the saved text cannot be read. */
export function toE164(value: string) {
  return parsePhoneNumberFromString(value, DEFAULT_COUNTRY)?.number ?? ""
}
