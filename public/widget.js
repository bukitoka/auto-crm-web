// Auto CRM live chat. Paste on your website:
// <script src="https://your-crm.example.com/widget.js" data-site="YOUR_KEY" async></script>
;(() => {
  const script = document.currentScript
  const site = script?.dataset.site
  if (!site || window.autoCrmChat) return
  window.autoCrmChat = true
  const crm = new URL(script.src).origin

  const button = document.createElement("button")
  button.type = "button"
  button.setAttribute("aria-label", "Chat")
  button.setAttribute("aria-expanded", "false")
  button.innerHTML =
    '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z"/></svg>'
  button.style.cssText =
    "position:fixed;right:20px;bottom:20px;z-index:2147483000;width:56px;height:56px;border:0;border-radius:50%;background:#0f766e;color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer"

  const dot = document.createElement("span")
  dot.style.cssText =
    "position:absolute;top:2px;right:2px;width:12px;height:12px;border-radius:50%;background:#dc2626;display:none"
  button.append(dot)

  let frame
  function toggle(open) {
    if (open && !frame) {
      // Loaded on first use, so the snippet costs the page almost nothing.
      frame = document.createElement("iframe")
      frame.title = "Chat"
      // The page address without its query string, which can carry private values.
      const page = location.origin + location.pathname
      frame.src = `${crm}/widget?site=${encodeURIComponent(site)}&page=${encodeURIComponent(page)}`
      frame.style.cssText =
        "position:fixed;right:20px;bottom:88px;z-index:2147483000;width:min(380px,calc(100vw - 40px));height:min(600px,calc(100vh - 108px));border:1px solid rgba(0,0,0,.12);border-radius:16px;background:#fff"
      document.body.append(frame)
    }
    if (frame) frame.style.display = open ? "block" : "none"
    if (open) dot.style.display = "none"
    button.setAttribute("aria-expanded", String(open))
  }

  button.addEventListener("click", () => toggle(button.getAttribute("aria-expanded") !== "true"))
  window.addEventListener("message", (event) => {
    if (event.origin !== crm || event.source !== frame?.contentWindow) return
    if (event.data === "autocrm:close") toggle(false)
    if (event.data === "autocrm:unread" && frame.style.display === "none") {
      dot.style.display = "block"
    }
  })

  const add = () => document.body.append(button)
  if (document.body) add()
  else document.addEventListener("DOMContentLoaded", add)
})()
