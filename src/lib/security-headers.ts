/** The Content-Security-Policy, with who may put the page in a frame. */
export function contentSecurityPolicy(frameAncestors: string) {
  const isDev = process.env.NODE_ENV === "development"
  return [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: blob: https:${isDev ? " http:" : ""}`,
    "font-src 'self'",
    `connect-src 'self'${isDev ? " ws:" : ""}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    `frame-ancestors ${frameAncestors}`,
  ].join("; ")
}

/** For the chat widget: ourselves (the preview) and the websites listed in Settings. */
export function widgetAncestors(domains: string[]) {
  const sources = domains.map((domain) =>
    /^(localhost|127\.0\.0\.1)(:|$)/.test(domain) ? `http://${domain}` : `https://${domain}`,
  )
  return ["'self'", ...sources].join(" ")
}
