// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { menu } from "../src/components/menu/menu"
import { mount } from "../src/testing/mount"

const unmounts: (() => void)[] = []
afterEach(() => {
  unmounts.splice(0).forEach((unmount) => unmount())
  document.body.replaceChildren()
})

const pointer = (type: string, clientX: number, clientY: number) =>
  new PointerEvent(type, { pointerType: "mouse", clientX, clientY })

test("a pointerleave without movement, like when the content flips, keeps the highlight", async () => {
  const root = mount(
    menu,
    {},
    `<div><trigger>Edit</trigger><content><item value="copy">Copy</item><item value="paste">Paste</item></content></div>`
  )
  unmounts.push(root.unmount)
  await root.click(root.part("trigger")!)
  const content = root.part("content")!
  const copy = root.part("item")!
  content.dispatchEvent(pointer("pointerenter", 10, 10))
  copy.dispatchEvent(pointer("pointermove", 12, 12))
  expect(root.state.highlighted).not.toBe(null)
  content.dispatchEvent(pointer("pointerleave", 12, 12))
  expect(root.state.highlighted).not.toBe(null)
  content.dispatchEvent(pointer("pointerleave", 300, 300))
  expect(root.state.highlighted).toBe(null)
})
