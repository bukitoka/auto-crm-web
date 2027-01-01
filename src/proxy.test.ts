import { NextRequest } from "next/server"
import { describe, expect, it, vi } from "vitest"
import { SESSION_COOKIE } from "@/lib/constants"
import { config, proxy } from "./proxy"

function request(path: string, { loggedIn = false } = {}) {
  const req = new NextRequest(new URL(path, "http://localhost:3000"))
  if (loggedIn) req.cookies.set(SESSION_COOKIE, "jwt-123")
  return req
}

/** `location` header of a redirect, or null when the request passes through. */
function redirectTarget(response: Response) {
  return response.headers.get("location")
}

describe("proxy", () => {
  describe("without a session", () => {
    it("redirects protected pages to /login and remembers where the user was going", async () => {
      const response = await proxy(request("/contacts?status=lead"))

      expect(response.status).toBe(307)
      const target = new URL(redirectTarget(response) ?? "")
      expect(target.pathname).toBe("/login")
      expect(target.searchParams.get("from")).toBe("/contacts?status=lead")
    })

    it("redirects / to /login without a `from` param", async () => {
      const response = await proxy(request("/"))

      expect(redirectTarget(response)).toBe("http://localhost:3000/login")
    })

    it("lets the user open the login page", async () => {
      expect(redirectTarget(await proxy(request("/login")))).toBeNull()
    })

    it("sends the removed /register page to login", async () => {
      expect(redirectTarget(await proxy(request("/register")))).toContain("/login")
    })

    it("lets /logout through", async () => {
      expect(redirectTarget(await proxy(request("/logout")))).toBeNull()
    })
  })

  describe("with a session", () => {
    it("lets protected pages through", async () => {
      const response = await proxy(request("/deals/123", { loggedIn: true }))

      expect(redirectTarget(response)).toBeNull()
      expect(response.headers.get("x-middleware-next")).toBe("1")
    })

    it("keeps logged-in users away from the auth pages", async () => {
      expect(redirectTarget(await proxy(request("/login", { loggedIn: true })))).toBe(
        "http://localhost:3000/assistant",
      )
    })

    it("lets /logout through so the cookie can be cleared", async () => {
      expect(redirectTarget(await proxy(request("/logout", { loggedIn: true })))).toBeNull()
    })
  })

  describe("sliding sessions", () => {
    const now = Math.floor(Date.now() / 1000)
    const tokenFrom = (iat: number) => `h.${btoa(JSON.stringify({ iat, exp: iat + 1000 }))}.s`
    async function visit(token: string) {
      const req = request("/deals")
      req.cookies.set(SESSION_COOKIE, token)
      return proxy(req)
    }

    it("renews a token past the middle of its life", async () => {
      const fetch = vi.fn().mockResolvedValue(Response.json({ access_token: "new-token" }))
      vi.stubGlobal("fetch", fetch)

      const response = await visit(tokenFrom(now - 700))

      expect(response.cookies.get(SESSION_COOKIE)?.value).toBe("new-token")
      vi.unstubAllGlobals()
    })

    it("leaves a young token alone", async () => {
      const fetch = vi.fn()
      vi.stubGlobal("fetch", fetch)

      await visit(tokenFrom(now - 10))

      expect(fetch).not.toHaveBeenCalled()
      vi.unstubAllGlobals()
    })
  })

  describe("matcher", () => {
    // Same regex Next.js builds from `config.matcher` (anchored path match).
    const matcher = new RegExp(`^${config.matcher[0]}$`)

    it.each([
      "/_next/static/chunks/app.js",
      "/_next/image",
      "/favicon.ico",
      "/logo.svg",
      "/images/photo.png",
    ])("skips public asset %s", (path) => {
      expect(matcher.test(path)).toBe(false)
    })

    it.each(["/", "/dashboard", "/contacts/123", "/login"])("runs on page %s", (path) => {
      expect(matcher.test(path)).toBe(true)
    })
  })
})

describe("chat widget", () => {
  const visit = (path: string) => proxy(new NextRequest(`http://localhost:3000${path}`))

  it("is public and framed only by the websites listed in Settings", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ allowed_domains: ["shop.example.com", "localhost:5500"] })),
    )

    const response = await visit(`/widget?site=${"a".repeat(24)}`)

    expect(response.headers.get("location")).toBeNull()
    expect(response.headers.get("content-security-policy")).toContain(
      "frame-ancestors 'self' https://shop.example.com http://localhost:5500",
    )
    vi.unstubAllGlobals()
  })

  it("allows no other website for an unknown key, and serves the snippet to anyone", async () => {
    const response = await visit("/widget?site=nope")

    expect(response.headers.get("content-security-policy")).toMatch(/frame-ancestors 'self'$/)
    expect((await visit("/widget.js")).headers.get("location")).toBeNull()
  })
})

describe("chat widget without the API", () => {
  const visit = (path: string, method = "GET") =>
    proxy(new NextRequest(`http://localhost:3000${path}`, { method }))

  it("stays framable by us only when the API is down or refuses", async () => {
    for (const answer of [
      () => Promise.reject(new Error("down")),
      () => Promise.resolve(new Response(null, { status: 404 })),
    ]) {
      vi.stubGlobal("fetch", vi.fn(answer))
      const response = await visit(`/widget?site=${"b".repeat(24)}`)
      expect(response.headers.get("content-security-policy")).toMatch(/frame-ancestors 'self'$/)
    }
    vi.unstubAllGlobals()
  })

  it("leaves the widget's own form posts alone", async () => {
    const response = await visit("/widget?site=x", "POST")

    expect(response.headers.get("content-security-policy")).toBeNull()
    expect((await visit("/widget")).headers.get("content-security-policy")).toContain("'self'")
  })
})
