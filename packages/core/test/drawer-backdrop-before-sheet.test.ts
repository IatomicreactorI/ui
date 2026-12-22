// @vitest-environment jsdom
import { expect, test } from "vitest"
import { drawer } from "../src/components/drawer/drawer"
import { bind } from "../src/foundation/kernel/part"

Element.prototype.getAnimations ??= () => []
HTMLElement.prototype.showPopover ??= function () {}
HTMLElement.prototype.hidePopover ??= function () {}

test("a drawer closes on a press on its backdrop before its sheet code arrives", () => {
  const instance = drawer({ id: "d", defaultOpen: true })
  const host = document.body.appendChild(document.createElement("div"))
  const backdrop = host.appendChild(document.createElement("div"))
  const el = host.appendChild(document.createElement("div"))
  const unbindBackdrop = bind(instance.part("backdrop"), backdrop)
  const unbind = bind(instance.part("content"), el)
  for (const type of ["pointerdown", "click"]) {
    backdrop.dispatchEvent(new Event(type, { bubbles: true }))
  }
  expect(instance.get().open).toBe(false)
  unbind()
  unbindBackdrop()
  instance.destroy()
  host.remove()
})
