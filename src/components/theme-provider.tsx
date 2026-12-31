"use client"

import { ThemeProvider as NextThemesProvider } from "next-themes"
import type { ComponentProps } from "react"

// next-themes renders a script that sets the theme before first paint. That is only needed in the
// server's HTML; when React draws the tree in the browser (a 404 does), it warns about a script it
// cannot run, so mark it as data there. https://github.com/pacocoursey/next-themes/issues/387
const scriptProps = typeof window === "undefined" ? undefined : { type: "application/json" }

export function ThemeProvider(props: ComponentProps<typeof NextThemesProvider>) {
  return <NextThemesProvider scriptProps={scriptProps} {...props} />
}
