"use client"

import flags from "react-phone-number-input/flags"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { setLocale } from "@/lib/i18n/actions"
import { useLocale, useT } from "@/lib/i18n/client"

// Language names stay in their own language so anyone can find theirs.
const languages = [
  { locale: "en", country: "GB", name: "English" },
  { locale: "id", country: "ID", name: "Bahasa" },
] as const

function Flag({ country }: { country: "GB" | "ID" }) {
  const Svg = flags[country]
  return (
    <span
      aria-hidden
      className="flex h-3.5 w-5 shrink-0 overflow-hidden rounded-[3px] [&_svg]:size-full!"
    >
      {Svg ? <Svg title="" /> : null}
    </span>
  )
}

export function LanguageToggle() {
  const locale = useLocale()
  const t = useT()
  const current = languages.find((language) => language.locale === locale) ?? languages[0]

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={t("Change language")}>
          <Flag country={current.country} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuRadioGroup value={locale} onValueChange={(value) => void setLocale(value)}>
          {languages.map((language) => (
            <DropdownMenuRadioItem key={language.locale} value={language.locale}>
              <Flag country={language.country} /> {language.name}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
