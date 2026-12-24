// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { popover } from "../src/components/popover/popover"
import { bind } from "../src/foundation/kernel/part"

let cleanups: (() => void)[] = []
afterEach(() => {
  cleanups.forEach((cleanup) => cleanup())
  cleanups = []
  document.getElementById("ui-sdk-hidden")?.remove()
  document.getElementById("ui-sdk-popover-reset")?.remove()
  document.body.replaceChildren()
})

test("a popover's content in a shadow root gets the hidden rule and the popover reset there", () => {
  const host = document.body.appendChild(document.createElement("div"))
  const shadow = host.attachShadow({ mode: "open" })
  const trigger = shadow.appendChild(document.createElement("button"))
  const content = Object.assign(document.createElement("div"), {
    getAnimations: () => [],
  })
  content.setAttribute("data-slot", "popover-content")
  content.setAttribute("aria-label", "Panel")
  shadow.append(content)
  const instance = popover({ id: "shadow" })
  cleanups.push(
    bind(instance.part("trigger"), trigger),
    bind(instance.part("content", { keepMounted: true }), content),
    () => instance.destroy()
  )
  expect(shadow.getElementById("ui-sdk-hidden")?.textContent).toContain(
    "display: none !important"
  )
  expect(shadow.getElementById("ui-sdk-popover-reset")?.textContent).toContain(
    '[data-slot="popover-content"][popover]'
  )
  expect(shadow.firstElementChild?.localName).toBe("style")
})
