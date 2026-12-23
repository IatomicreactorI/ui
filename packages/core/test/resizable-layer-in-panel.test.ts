// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { registerHandle } from "../src/components/resizable/resizable-handles"
import { pushLayer } from "../src/foundation/platform/layers"

let cleanups: (() => void)[] = []
afterEach(() => {
  cleanups.forEach((cleanup) => cleanup())
  cleanups = []
  document.body.replaceChildren()
})

function group(parent: Element) {
  const root = parent.appendChild(document.createElement("div"))
  const panel = root.appendChild(document.createElement("div"))
  const handle = root.appendChild(document.createElement("div"))
  panel.id = "panel"
  handle.getBoundingClientRect = () => new DOMRect(0, 100, 300, 1)
  const starts: string[] = []
  cleanups.push(
    registerHandle({
      el: handle,
      root: () => root,
      axis: () => "y",
      cursor: () => "row-resize",
      start: (event) => starts.push((event.target as HTMLElement).id),
      hover: () => {},
    })
  )
  return { panel, starts }
}

function openLayer(el: HTMLElement) {
  cleanups.push(
    pushLayer({
      el,
      contains: (target) => el.contains(target),
      active: () => true,
      modal: false,
    })
  )
}

function press(target: HTMLElement) {
  target.dispatchEvent(
    new PointerEvent("pointerdown", {
      bubbles: true,
      cancelable: true,
      isPrimary: true,
      pointerType: "mouse",
      clientX: 50,
      clientY: 100,
    })
  )
}

test("a popup open inside a panel keeps the presses over a handle", () => {
  const { panel, starts } = group(document.body)
  const menu = panel.appendChild(document.createElement("div"))
  menu.id = "menu"
  openLayer(menu)
  press(menu)
  expect(starts).toEqual([])
  press(panel)
  expect(starts).toEqual(["panel"])
})

test("a group slotted into a popup's shadow tree keeps its handle", () => {
  const host = document.body.appendChild(document.createElement("div"))
  const content = host
    .attachShadow({ mode: "open" })
    .appendChild(document.createElement("div"))
  content.append(document.createElement("slot"))
  const { panel, starts } = group(host)
  openLayer(content)
  press(panel)
  expect(starts).toEqual(["panel"])
})
