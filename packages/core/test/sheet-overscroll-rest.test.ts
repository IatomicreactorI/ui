// @vitest-environment jsdom
// iOS Safari can leave a scroll-snap sheet resting in the room past its
// largest snap point after a hard pull. The sheet springs back from there.
import { afterEach, expect, test, vi } from "vitest"
import { sheetPhysics } from "../src/foundation/motion/physics"
import type { SheetDriver } from "../src/foundation/popups/sheet-driver"
import { createScrollSnapDriver } from "../src/foundation/popups/sheet-scroll-snap"

const animations: { onfinish: (() => void) | null }[] = []
Element.prototype.animate = function () {
  const animation = { onfinish: null, startTime: 0, cancel() {} }
  animations.push(animation)
  return animation as never
}
globalThis.IntersectionObserver = class {
  observe() {}
  disconnect() {}
} as never
Object.assign(window, { ScrollTimeline: class {} })

let driver: SheetDriver | undefined
afterEach(() => {
  driver?.destroy()
  document.body.replaceChildren()
  animations.length = 0
  vi.useRealTimers()
})

function setup() {
  const host = document.createElement("div")
  const sheet = document.createElement("div")
  host.append(sheet)
  document.body.append(host)
  const rests: (string | null)[] = []
  const none = () => {}
  driver = createScrollSnapDriver({
    sheet,
    host,
    side: () => "bottom",
    config: () => ({
      snapPoints: [
        { id: "half", extent: 200 },
        { id: "full", extent: 400 },
      ],
      dimension: 1000,
      dismissible: true,
      expandOnScroll: true,
      physics: sheetPhysics.ios,
    }),
    size: () => 400,
    closedExtent: () => -120,
    reducedMotion: () => false,
    owns: () => true,
    canMouseDrag: () => true,
    onSnap: none,
    onRest: (id) => rests.push(id),
    onDismiss: none,
    onDismissAttempt: none,
    onDragChange: none,
    isInteractive: () => false,
    onFrame: none,
    onMotion: none,
    onMotionStart: none,
  })
  driver.open("half", false)
  return { host, rests }
}

function pullAndRest(host: HTMLElement, scrollTop: number) {
  vi.useFakeTimers()
  host.dispatchEvent(new Event("touchstart"))
  host.dispatchEvent(new Event("touchmove"))
  host.scrollTop = scrollTop
  host.dispatchEvent(new Event("scroll"))
  host.dispatchEvent(new Event("touchend"))
  host.dispatchEvent(new Event("scrollend"))
  vi.advanceTimersByTime(200)
}

test("a sheet left past its largest snap point springs back to it", () => {
  const { host, rests } = setup()
  pullAndRest(host, 544)
  expect(animations).toHaveLength(1)
  expect(host.scrollTop).toBe(520)
  animations[0].onfinish?.()
  expect(rests.at(-1)).toBe("full")
})

test("a sheet resting at its largest snap point doesn't move", () => {
  const { host, rests } = setup()
  pullAndRest(host, 520)
  expect(animations).toHaveLength(0)
  expect(rests.at(-1)).toBe("full")
})
