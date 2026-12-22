// @vitest-environment jsdom
import { afterEach, expect, test, vi } from "vitest"
import { bind } from "../src/foundation/kernel/part"
import { menu } from "./menu-parts"

Element.prototype.scrollIntoView ??= () => {}

afterEach(() => {
  vi.unstubAllGlobals()
  document.body.replaceChildren()
})

test("a press open leaves focus in a nested popup rendered elsewhere that took it before the frame", () => {
  const frames: FrameRequestCallback[] = []
  vi.stubGlobal("requestAnimationFrame", (run: FrameRequestCallback) =>
    frames.push(run)
  )
  const root = menu({ id: "file" })
  const share = menu({ id: "share", parent: root.api })
  const trigger = document.body.appendChild(document.createElement("button"))
  trigger.textContent = "File"
  bind(root.part("trigger", { id: "file-trigger" }), trigger)
  const content = document.body.appendChild(document.createElement("div"))
  bind(root.part("content"), content)
  const copy = content.appendChild(document.createElement("div"))
  copy.textContent = "Copy"
  bind(root.part("item", { id: "copy" }), copy)
  const shareTrigger = content.appendChild(document.createElement("div"))
  shareTrigger.textContent = "Share"
  bind(share.part("trigger", { id: "share-trigger" }), shareTrigger)
  const shareContent = document.body.appendChild(document.createElement("div"))
  bind(share.part("content"), shareContent)
  const email = shareContent.appendChild(document.createElement("div"))
  email.textContent = "Email"
  email.tabIndex = -1
  bind(share.part("item", { id: "email" }), email)
  root.api.open({
    event: new PointerEvent("pointerdown", { pointerType: "mouse" }),
  })
  share.api.open()
  // jsdom hides the nested popover, which a browser would show.
  shareContent.style.display = "block"
  email.focus()
  frames.splice(0).forEach((run) => run(0))
  expect(document.activeElement).toBe(email)
})
