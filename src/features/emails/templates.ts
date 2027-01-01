export type EmailTemplate = { id: string; name: string; subject: string; body: string }

/** Fill `{first_name}` and `{name}` with the recipient's; without one they stay to be typed. */
export function fillTemplate(text: string, name: string | undefined) {
  if (!name) return text
  return text.replaceAll("{first_name}", name.split(" ")[0]).replaceAll("{name}", name)
}
