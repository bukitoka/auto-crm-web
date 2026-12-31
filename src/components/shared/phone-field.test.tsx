import { screen } from "@testing-library/react"
import { useForm, useWatch } from "react-hook-form"
import { describe, expect, it } from "vitest"
import { formatPhone, toE164 } from "@/lib/phone"
import { phone } from "@/lib/validation"
import { renderWithUser } from "@/test/render"
import { PhoneField } from "./phone-field"

function Form({ saved = "" }: { saved?: string }) {
  const { control } = useForm({ defaultValues: { phone: saved } })
  const value = useWatch({ control, name: "phone" })
  return (
    <>
      <PhoneField control={control} name="phone" label="Phone" />
      <output>{value}</output>
    </>
  )
}

describe("PhoneField", () => {
  it("stores the number with its country code and takes digits only", async () => {
    const { user } = renderWithUser(<Form />)

    await user.type(screen.getByLabelText("Phone"), "0812abc3456😀789")

    expect(screen.getByRole("status")).toHaveTextContent("+628123456789")
  })

  it("switches the dialling code from the country list", async () => {
    const { user } = renderWithUser(<Form />)

    await user.click(screen.getByRole("combobox", { name: "Country code: Indonesia" }))
    await user.type(await screen.findByPlaceholderText("Search country or code"), "Singapore")
    await user.click(await screen.findByRole("option", { name: /Singapore/ }))
    await user.type(screen.getByLabelText("Phone"), "81234567")

    expect(screen.getByRole("status")).toHaveTextContent("+6581234567")
  })

  it("leaves a saved number it cannot read untouched", () => {
    renderWithUser(<Form saved="ask reception" />)

    expect(screen.getByText("Saved as ask reception")).toBeInTheDocument()
    expect(screen.getByRole("status")).toHaveTextContent("ask reception")
  })
})

it("formats and checks numbers", () => {
  expect(formatPhone("+628123456789")).toBe("+62 812 3456 789")
  expect(formatPhone("(555) 010")).toBe("(555) 010")
  expect(toE164("08123456789")).toBe("+628123456789")
  expect(phone("+6212")).toBe("Enter a complete phone number")
  expect(phone("+628123456789")).toBeUndefined()
})
