export const ENTITIES = [
  { value: "contact", label: "Contacts" },
  { value: "company", label: "Companies" },
  { value: "deal", label: "Deals" },
] as const

export const FIELD_TYPES = [
  { value: "text", label: "Text" },
  { value: "number", label: "Number" },
  { value: "date", label: "Date" },
  { value: "select", label: "Choice" },
] as const

export type Entity = (typeof ENTITIES)[number]["value"]
export type FieldType = (typeof FIELD_TYPES)[number]["value"]

export type CustomField = {
  id: string
  entity: Entity
  label: string
  type: FieldType
  options: string[]
}

export type RecordFields = { fields: CustomField[]; values: Record<string, string> }
