import { z } from "zod"
import { emptyToNull } from "@/lib/form"
import { domain, freeText, label, text, website } from "@/lib/validation"
import type { Company, CompanyPayload } from "./types"

export const companyFormSchema = z.object({
  name: text(label, 200, "Name is required"),
  domain: text(domain, 255),
  industry: text(label, 100),
  size: text(label, 50),
  website: text(website, 255),
  notes: text(freeText, 10_000),
})
export type CompanyFormValues = z.infer<typeof companyFormSchema>

export const emptyCompanyForm: CompanyFormValues = {
  name: "",
  domain: "",
  industry: "",
  size: "",
  website: "",
  notes: "",
}

export const COMPANY_SIZES = ["1-10", "11-50", "51-200", "201-1000", "1000+"] as const

export function companyToForm(company: Company): CompanyFormValues {
  return {
    name: company.name,
    domain: company.domain ?? "",
    industry: company.industry ?? "",
    size: company.size ?? "",
    website: company.website ?? "",
    notes: company.notes ?? "",
  }
}

export function toCompanyPayload(values: CompanyFormValues): CompanyPayload {
  return emptyToNull(values) as CompanyPayload
}
