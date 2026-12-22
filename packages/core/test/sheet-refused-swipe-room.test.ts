// @vitest-environment jsdom
// Chrome doesn't scroll past the top, so a sheet that can't be dismissed
// rests with room below its smallest snap point for a swipe to give into.
import { afterEach, expect, test } from "vitest"
import { sheetPhysics } from "../src/foundation/motion/physics"
import type { SheetDriver } from "../src/foundation/popups/sheet-driver"
import { createScrollSnapDriver } from "../src/foundation/popups/sheet-scroll-snap"

Element.prototype.animate = function () {
  return { onfinish: null, startTime: 0, cancel() {} } as never
}
globalThis.IntersectionObserver = class {
  observe() {}
  disconnect() {}
} as never

let driver: SheetDriver | undefined
afterEach(() => {
  driver?.destroy()
  document.body.replaceChildren()
})

function setup() {
  const host = document.createElement("div")
  const sheet = document.createElement("div")
  host.append(sheet)
  document.body.append(host)
  const calls = { attempts: 0 }
  const none = () => {}
  driver = createScrollSnapDriver({
    sheet,
    host,
    side: () => "bottom",
    config: () => ({
      snapPoints: [{ id: "full", extent: 400 }],
      dimension: 1000,
      dismissible: false,
      expandOnScroll: true,
      physics: sheetPhysics.ios,
    }),
    size: () => 400,
    closedExtent: () => -120,
    reducedMotion: () => false,
    owns: () => true,
    canMouseDrag: () => true,
    onSnap: none,
    onRest: none,
    onDismiss: none,
    onDismissAttempt: () => calls.attempts++,
    onDragChange: none,
    isInteractive: () => false,
    onFrame: none,
    onMotion: none,
    onMotionStart: none,
  })
  driver.open("full", false)
  return { host, calls }
}

function swipe(host: HTMLElement, scrollTop: number) {
  host.dispatchEvent(new Event("touchstart"))
  host.dispatchEvent(new Event("touchmove"))
  host.scrollTop = scrollTop
  host.dispatchEvent(new Event("scroll"))
  host.dispatchEvent(new Event("touchend"))
}

test("a sheet that can't be dismissed rests with room to give below it", () => {
  const { host } = setup()
  expect(host.scrollTop).toBeGreaterThan(0)
})

test("a swipe down that the scroll's top stops still asks to dismiss", () => {
  const { host, calls } = setup()
  swipe(host, 0)
  expect(calls.attempts).toBe(1)
})

test("a touch that leaves the sheet where it rests doesn't ask to dismiss", () => {
  const { host, calls } = setup()
  swipe(host, host.scrollTop)
  expect(calls.attempts).toBe(0)
})
