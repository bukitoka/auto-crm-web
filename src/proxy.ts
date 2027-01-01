import { type NextRequest, NextResponse } from "next/server"
import { AUTH_ROUTES, HOME_PATH, SESSION_COOKIE, sessionCookieOptions } from "@/lib/constants"

const API_URL = process.env.API_URL ?? "http://localhost:8000/api/v1"

/** Whether a token is past the middle of its life. Not a validity check: the API does that. */
function isHalfSpent(token: string) {
  try {
    const payload = token.split(".")[1].replaceAll("-", "+").replaceAll("_", "/")
    const { iat, exp } = JSON.parse(atob(payload))
    const now = Date.now() / 1000
    return now < exp && now > (iat + exp) / 2
  } catch {
    return false
  }
}

/** Sliding session: whoever stays active is not signed out in the middle of their work. */
async function renewSession(response: NextResponse, token: string) {
  try {
    const renewed = await fetch(`${API_URL}/auth/refresh`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
      signal: AbortSignal.timeout(2000),
    })
    if (renewed.ok) {
      const { access_token } = await renewed.json()
      response.cookies.set(SESSION_COOKIE, access_token, sessionCookieOptions())
    }
  } catch {
    // The current token still works; try again on the next request.
  }
  return response
}

/**
 * Optimistic auth check (cookie presence only). The API still validates the
 * JWT on every call; an expired token is handled by `apiFetch`, which redirects to `/logout`.
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  const token = request.cookies.get(SESSION_COOKIE)?.value
  const hasSession = request.cookies.has(SESSION_COOKIE)
  const isAuthRoute = AUTH_ROUTES.some((route) => pathname.startsWith(route))

  if (pathname.startsWith("/logout")) return NextResponse.next()

  if (!hasSession && !isAuthRoute) {
    const url = new URL("/login", request.url)
    if (pathname !== "/") url.searchParams.set("from", `${pathname}${search}`)
    return NextResponse.redirect(url)
  }

  if (hasSession && isAuthRoute) {
    return NextResponse.redirect(new URL(HOME_PATH, request.url))
  }

  const response = NextResponse.next()
  return token && isHalfSpent(token) ? renewSession(response, token) : response
}

export const config = {
  // Skip Next internals and static files.
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
}
