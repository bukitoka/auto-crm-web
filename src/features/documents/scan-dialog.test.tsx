import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, test, vi } from "vitest"
import { scanDocument } from "./mutations"
import { ScanDialog } from "./scan-dialog"
import { canScan, type SavedDocument } from "./types"

vi.mock("./mutations", () => ({ scanDocument: vi.fn() }))

const document: SavedDocument = {
  id: "d1",
  filename: "invoice.pdf",
  notes: null,
  content_type: "application/pdf",
  size: 10,
  created_at: "2026-01-01T00:00:00Z",
}

test("only pictures and PDFs can be scanned", () => {
  expect(canScan(document)).toBe(true)
  expect(canScan({ ...document, content_type: "image/png" })).toBe(true)
  expect(canScan({ ...document, content_type: "text/plain" })).toBe(false)
})

test("shows the scanned text and copies it", async () => {
  vi.mocked(scanDocument).mockResolvedValue({
    ok: true,
    data: { text: "Total 1,200", truncated: false },
  })
  const user = userEvent.setup()
  render(<ScanDialog document={document} />)

  await user.click(screen.getByRole("button", { name: "Scan text in invoice.pdf" }))
  expect(await screen.findByRole("textbox", { name: "Scanned text" })).toHaveValue("Total 1,200")

  await user.click(screen.getByRole("button", { name: "Copy text" }))
  expect(await navigator.clipboard.readText()).toBe("Total 1,200")
})
