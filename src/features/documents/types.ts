import type { RecordLinks } from "@/features/workspace/record-links"

export type DocumentText = { text: string; truncated: boolean }

export type SavedDocument = RecordLinks & {
  id: string
  filename: string
  notes: string | null
  content_type: string
  size: number
  created_at: string
}

/** Only pictures and PDFs need scanning; the other file types are already text. */
export function canScan({ content_type }: SavedDocument) {
  return content_type.startsWith("image/") || content_type === "application/pdf"
}
