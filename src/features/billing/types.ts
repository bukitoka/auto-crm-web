export type Kind = "quote" | "invoice"
export type Status = "draft" | "sent" | "accepted" | "declined" | "paid" | "void"

export const STATUSES: Record<Kind, Status[]> = {
  quote: ["draft", "sent", "accepted", "declined"],
  invoice: ["draft", "sent", "paid", "void"],
}

export type LineItem = { description: string; quantity: number; unit_price: number }

export type BillingDocument = {
  id: string
  kind: Kind
  number: string
  deal_id: string
  deal_title: string
  customer_name: string | null
  customer_email: string | null
  seller_name: string
  seller_details: string
  prepared_by: string | null
  status: Status
  issued_on: string
  due_on: string | null
  currency: string
  items: LineItem[]
  tax_percent: number
  subtotal: number
  tax: number
  total: number
  notes: string | null
}

export type NewDocument = {
  kind: Kind
  deal_id: string
  items: { description: string; quantity: string; unit_price: string }[]
  tax_percent: string
  due_on: string | null
  notes: string | null
}
