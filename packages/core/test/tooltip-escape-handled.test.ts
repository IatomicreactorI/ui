// @vitest-environment jsdom
import { expect, test } from "vitest"
import { tooltip } from "../src/components/tooltip/tooltip"
import { bind } from "../src/foundation/kernel/part"

globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as never

function pressEscape(defaultOpen: boolean) {
  const trigger = document.body.appendChild(
    Object.assign(document.createElement("button"), { textContent: "Save" })
  )
  const content = document.body.appendChild(
    Object.assign(document.createElement("div"), {
      textContent: "Saves the draft",
    })
  )
  const instance = tooltip({ id: "t", defaultOpen })
  const unbind = [
    bind(instance.part("trigger", { id: "a" }), trigger),
    bind(instance.part("content"), content),
  ]
  const seen: boolean[] = []
  const listen = (event: KeyboardEvent) => seen.push(event.defaultPrevented)
  document.body.addEventListener("keydown", listen)
  trigger.dispatchEvent(
    new KeyboardEvent("keydown", {
      key: "Escape",
      bubbles: true,
      cancelable: true,
    })
  )
  const open = instance.api.isOpen()
  document.body.removeEventListener("keydown", listen)
  unbind.forEach((cleanup) => cleanup())
  instance.destroy()
  document.body.replaceChildren()
  return { seen, open }
}

test("the trigger's ancestors hear the Escape that closes a tooltip as handled", () => {
  expect(pressEscape(true)).toEqual({ seen: [true], open: false })
})

test("Escape on the trigger of a closed tooltip stays the page's", () => {
  expect(pressEscape(false)).toEqual({ seen: [false], open: false })
})
