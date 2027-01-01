"use client"

import { Printer } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useT } from "@/lib/i18n/client"

/** The browser's print dialog has "Save as PDF". */
export function PrintButton() {
  const t = useT()
  return (
    <Button onClick={() => window.print()} className="print:hidden">
      <Printer />
      {t("Print or save as PDF")}
    </Button>
  )
}
