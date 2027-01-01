"use client"

import type { ComponentProps } from "react"
import { type Control, Controller, type FieldValues, type Path } from "react-hook-form"
import PhoneInput, { type Country, getCountryCallingCode } from "react-phone-number-input"
import flags from "react-phone-number-input/flags"
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
} from "@/components/ui/combobox"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { useT } from "@/lib/i18n/client"
import { DEFAULT_COUNTRY, toE164 } from "@/lib/phone"

type CountryOption = { value: Country; label: string }

function Flag({ country }: { country: Country }) {
  const Svg = flags[country]
  return (
    <span aria-hidden className="flex h-3.5 w-5 shrink-0 overflow-hidden rounded-[3px] bg-muted">
      {Svg ? <Svg title="" /> : null}
    </span>
  )
}

function CountrySelect({
  value,
  onChange,
  options,
  disabled,
}: {
  value?: Country
  onChange: (country?: Country) => void
  options: { value?: Country; label: string; divider?: boolean }[]
  disabled?: boolean
}) {
  const t = useT()
  const countries = options.filter((option): option is CountryOption => Boolean(option.value))
  const selected = countries.find((option) => option.value === value) ?? null

  return (
    <Combobox
      items={countries}
      value={selected}
      onValueChange={(option: CountryOption | null) => onChange(option?.value)}
      // Search by name, country code or dialling code.
      itemToStringLabel={(option: CountryOption) =>
        `${option.label} ${option.value} +${getCountryCallingCode(option.value)}`
      }
      disabled={disabled}
    >
      <ComboboxTrigger
        aria-label={t("Country code{value0}", { value0: selected ? `: ${selected.label}` : "" })}
        className="flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-input bg-card px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
      >
        {selected ? (
          <>
            <Flag country={selected.value} />
            <span className="tabular-nums">+{getCountryCallingCode(selected.value)}</span>
          </>
        ) : (
          t("Code")
        )}
      </ComboboxTrigger>
      <ComboboxContent className="w-72 min-w-72">
        <ComboboxInput placeholder={t("Search country or code")} showTrigger={false} />
        <ComboboxEmpty>{t("No country found.")}</ComboboxEmpty>
        <ComboboxList>
          {(option: CountryOption) => (
            <ComboboxItem key={option.value} value={option}>
              <Flag country={option.value} />
              <span className="min-w-0 flex-1 truncate">{option.label}</span>
              <span className="text-muted-foreground tabular-nums">
                +{getCountryCallingCode(option.value)}
              </span>
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}

function NumberInput(props: ComponentProps<typeof Input>) {
  return <Input {...props} type="tel" />
}

export function PhoneField<T extends FieldValues>({
  control,
  name,
  label,
}: {
  control: Control<T>
  name: Path<T>
  label: string
}) {
  const t = useT()
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => {
        const saved: string = field.value ?? ""
        const value = saved ? toE164(saved) : ""
        return (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={name}>{label}</FieldLabel>
            <PhoneInput
              id={name}
              className="flex gap-2"
              defaultCountry={DEFAULT_COUNTRY}
              flags={flags}
              value={value || undefined}
              onChange={(next?: string) => field.onChange(next ?? "")}
              onBlur={field.onBlur}
              countrySelectComponent={CountrySelect}
              inputComponent={NumberInput}
              autoComplete="tel"
              maxLength={24}
              aria-invalid={fieldState.invalid}
            />
            {saved && !value ? (
              <FieldDescription>{t("Saved as {saved}", { saved })}</FieldDescription>
            ) : null}
            {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
          </Field>
        )
      }}
    />
  )
}
