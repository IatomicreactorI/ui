// @vitest-environment jsdom
import { expect, test } from "vitest"
import { toolbar } from "../src/components/toolbar/toolbar"
import { bind } from "../src/foundation/kernel/part"

test("arrow keys skip buttons the page hides", async () => {
  const bar = toolbar({ id: "t" })
  const root = document.body.appendChild(document.createElement("div"))
  const wrapper = document.createElement("div")
  wrapper.hidden = true
  const buttons = ["a", "b", "c", "d"].map((id) => {
    const el = document.createElement("button")
    el.textContent = id
    return el
  })
  buttons[1].hidden = true
  wrapper.append(buttons[2])
  root.append(buttons[0], buttons[1], wrapper, buttons[3])
  const unbinds = [
    bind(bar.part("root"), root),
    ...buttons.map((el) =>
      bind(bar.part("button", { id: el.textContent! }), el)
    ),
  ]
  await Promise.resolve()
  const press = (el: HTMLElement, key: string, ctrlKey = false) =>
    el.dispatchEvent(
      new KeyboardEvent("keydown", { key, ctrlKey, bubbles: true })
    )
  buttons[0].focus()
  press(buttons[0], "ArrowRight", true)
  expect(document.activeElement).toBe(buttons[0])
  press(buttons[0], "ArrowRight")
  expect(document.activeElement).toBe(buttons[3])
  press(buttons[3], "ArrowLeft")
  expect(document.activeElement).toBe(buttons[0])
  unbinds.forEach((unbind) => unbind?.())
  document.body.replaceChildren()
})
