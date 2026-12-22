// @vitest-environment jsdom
import { expect, test } from "vitest"
import { dialog } from "../src/components/dialog/dialog"
import { popover } from "../src/components/popover/popover"
import { closeToFields, fieldOf } from "../src/foundation/forms/field-root"
import { mount } from "../src/testing/mount"

test("a field doesn't reach the controls inside an element closed to it, but those it lets through", () => {
  document.body.innerHTML = `<div data-slot="field"><div id="popup"><input id="search" /><input id="moved" /></div></div>`
  const field = document.querySelector('[data-slot="field"]')!
  const popup = document.getElementById("popup")!
  const search = document.getElementById("search")!
  const moved = document.getElementById("moved")!
  const release = closeToFields(popup, (control) => control === moved)
  const releaseAgain = closeToFields(popup)
  expect(fieldOf(search)).toBe(null)
  expect(fieldOf(moved)).toBe(field)
  release()
  expect(fieldOf(moved)).toBe(null)
  releaseAgain()
  expect(fieldOf(search)).toBe(field)
})

const emoji = `<div data-slot="field">
  <trigger>Add emoji</trigger>
  <content><title>Emoji</title><input aria-label="Search emoji"></content>
</div>`

test.each([
  { name: "popover", show: () => mount(popover, { defaultOpen: true }, emoji) },
  { name: "dialog", show: () => mount(dialog, { defaultOpen: true }, emoji) },
])("a field doesn't reach the controls inside a bound $name", ({ show }) => {
  const view = show()
  expect(fieldOf(view.root.querySelector("input")!)).toBe(null)
  view.unmount()
  document.body.replaceChildren()
})
