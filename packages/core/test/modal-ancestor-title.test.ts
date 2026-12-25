// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { inertOutside } from "../src/foundation/popups/modal"

Object.defineProperty(HTMLElement.prototype, "inert", {
  configurable: true,
  get(this: HTMLElement) {
    return this.hasAttribute("inert")
  },
  set(this: HTMLElement, value: boolean) {
    if (value) {
      this.setAttribute("inert", "")
    } else {
      this.removeAttribute("inert")
    }
  },
})

afterEach(() => document.body.replaceChildren())

function element(
  tag: string,
  attrs: { [name: string]: string },
  ...children: (Node | string)[]
) {
  const el = document.createElement(tag)
  for (const [name, value] of Object.entries(attrs)) {
    el.setAttribute(name, value)
  }
  el.append(...children)
  return el
}

test("a dialog a modal opens inside keeps the title that names it", () => {
  const title = element("h2", { id: "edit-title" }, "Edit product")
  const action = element("button", {}, "Save")
  const nested = element("div", { role: "dialog", "aria-modal": "true" })
  const parent = element(
    "div",
    { role: "dialog", "aria-labelledby": "edit-title" },
    title,
    action,
    element("div", {}, nested)
  )
  document.body.append(parent)
  const release = inertOutside([nested])
  expect(title.inert).toBe(false)
  expect(action.inert).toBe(true)
  release()
  expect(action.inert).toBe(false)
})
