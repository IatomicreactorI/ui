// @vitest-environment jsdom
import { expect, test, vi } from "vitest"
import { bindEscapeOwner, pushLayer } from "../src/foundation/platform/layers"
import { createShortcuts } from "../src/foundation/shortcuts/create-shortcuts"

const escape = () =>
  document.body.dispatchEvent(
    new KeyboardEvent("keydown", {
      key: "Escape",
      bubbles: true,
      cancelable: true,
    })
  )

const openLayer = (onEscape: () => void) => {
  const el = document.body.appendChild(document.createElement("div"))
  const pop = pushLayer({
    el,
    contains: (target) => el.contains(target),
    active: () => true,
    modal: false,
    onEscape,
  })
  return () => {
    pop()
    el.remove()
  }
}

test("Escape goes to an open layer before a page shortcut that listened first", () => {
  const shortcuts = createShortcuts()
  const shortcut = vi.fn()
  const off = shortcuts.register("escape", shortcut)
  const layer = vi.fn()
  const close = openLayer(layer)
  escape()
  expect(layer).toHaveBeenCalledOnce()
  expect(shortcut).not.toHaveBeenCalled()
  close()
  escape()
  expect(shortcut).toHaveBeenCalledOnce()
  off()
})

test("Escape in a toast that takes it skips a page shortcut that listened first", () => {
  const shortcuts = createShortcuts()
  const shortcut = vi.fn()
  const off = shortcuts.register("escape", shortcut, { allowInInput: true })
  const toast = document.body.appendChild(document.createElement("li"))
  const button = toast.appendChild(document.createElement("button"))
  let dismissible = true
  const release = bindEscapeOwner(toast, () => dismissible)
  const press = () =>
    button.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Escape",
        bubbles: true,
        cancelable: true,
      })
    )
  press()
  expect(shortcut).not.toHaveBeenCalled()
  dismissible = false
  press()
  expect(shortcut).toHaveBeenCalledOnce()
  dismissible = true
  release()
  press()
  expect(shortcut).toHaveBeenCalledTimes(2)
  off()
  toast.remove()
})
