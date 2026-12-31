"use client"

import { Copy, Download, ScanText } from "lucide-react"
import { useState, useTransition } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogScrollArea,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { toastResult } from "@/lib/toast-result"
import { scanDocument } from "./mutations"
import type { DocumentText, SavedDocument } from "./types"

export function ScanDialog({ document }: { document: SavedDocument }) {
  const [open, setOpen] = useState(false)
  const [result, setResult] = useState<DocumentText | null>(null)
  const [pending, startTransition] = useTransition()

  function change(next: boolean) {
    setOpen(next)
    if (!next || result || pending) return
    startTransition(async () => {
      const scanned = await scanDocument(document.id)
      if (scanned.ok) setResult(scanned.data)
      else {
        toastResult(scanned)
        setOpen(false)
      }
    })
  }

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text)
      toast.success("Text copied")
    } catch {
      toast.error("Could not copy. Select the text and copy it instead.")
    }
  }

  function download(text: string) {
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }))
    const link = window.document.createElement("a")
    link.href = url
    link.download = `${document.filename.replace(/\.[^.]+$/, "")}.txt`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <Dialog open={open} onOpenChange={change}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" aria-label={`Scan text in ${document.filename}`}>
          <ScanText /> Scan text
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl">
        <DialogScrollArea>
          <DialogHeader>
            <DialogTitle>Scanned text</DialogTitle>
            <DialogDescription className="wrap-anywhere">{document.filename}</DialogDescription>
          </DialogHeader>
          {result ? (
            <>
              <Textarea
                aria-label="Scanned text"
                readOnly
                value={result.text}
                className="max-h-[50svh] min-h-64 rounded-lg"
              />
              <p className="text-xs text-muted-foreground">
                Check names and numbers against the original. PDFs are read up to 10 pages
                {result.truncated ? ", and this text was cut off because it is very long" : ""}.
              </p>
              <DialogFooter>
                <Button variant="outline" onClick={() => download(result.text)}>
                  <Download /> Download .txt
                </Button>
                <Button onClick={() => copy(result.text)}>
                  <Copy /> Copy text
                </Button>
              </DialogFooter>
            </>
          ) : (
            <p role="status" className="py-8 text-center text-sm text-muted-foreground">
              Reading the file. Scanned pages can take a little while.
            </p>
          )}
        </DialogScrollArea>
      </DialogContent>
    </Dialog>
  )
}
