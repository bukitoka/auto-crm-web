import { z } from "zod"
import { label, text } from "@/lib/validation"

export const renameSchema = z.object({ title: text(label, 200, "Give the chat a name") })
