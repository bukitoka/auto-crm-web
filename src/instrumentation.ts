import * as Sentry from "@sentry/nextjs"

/** Reports server-side errors when SENTRY_DSN is set; without it nothing is sent. */
export function register() {
  if (!process.env.SENTRY_DSN) return
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    // The SDK collects all of these by default, and they hold session tokens and customer data.
    dataCollection: {
      userInfo: false,
      cookies: false,
      httpHeaders: false,
      httpBodies: [],
      urlQueryParams: false,
      databaseQueryData: false,
      stackFrameVariables: false,
    },
  })
}

export const onRequestError = Sentry.captureRequestError
