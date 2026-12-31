import { z } from "zod"
import { freeText, text } from "@/lib/validation"

export const documentSchema = z.object({ notes: text(freeText, 1000) })
