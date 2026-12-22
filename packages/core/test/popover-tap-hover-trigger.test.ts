// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { popover } from "../src/components/popover/popover"
import { mount } from "../src/testing/mount"

const unmounts: (() => void)[] = []
afterEach(() => {
  unmounts.splice(0).forEach((unmount) => unmount())
  document.body.replaceChildren()
})

const touchEnter = (el: HTMLElement) => {
  const event = new MouseEvent("pointerenter")
  Object.defineProperty(event, "pointerType", { value: "touch" })
  el.dispatchEvent(event)
}

test("a tap on another trigger of a popover that opens on hover moves it there", async () => {
  const view = mount(
    popover,
    { openOnHover: true, delay: 100 },
    `<div><trigger id="a">A</trigger><trigger id="b">B</trigger><content>Details</content></div>`
  )
  unmounts.push(view.unmount)
  const a = view.part("trigger", "a")!
  const b = view.part("trigger", "b")!
  touchEnter(a)
  await view.click(a)
  expect(a.getAttribute("aria-expanded")).toBe("true")
  touchEnter(b)
  await view.click(b)
  expect(view.state.open).toBe(true)
  expect(b.getAttribute("aria-expanded")).toBe("true")
  expect(a.getAttribute("aria-expanded")).toBe("false")
  await view.click(b)
  expect(view.state.open).toBe(false)
})
