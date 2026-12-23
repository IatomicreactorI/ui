// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { toastRegion } from "../src/components/toast/toast"
import { createToaster } from "../src/components/toast/toaster"
import { bind } from "../src/foundation/kernel/part"
import { createOverlays } from "../src/page/overlays/overlays"

globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver

let cleanups: (() => void)[] = []
afterEach(() => {
  cleanups.forEach((cleanup) => cleanup())
  cleanups = []
  document.body.replaceChildren()
})

test("a height transition that already finished isn't waited on again", async () => {
  const toaster = createToaster({ overlays: createOverlays() })
  const region = toastRegion({ id: "r", toaster })
  const el = document.body.appendChild(document.createElement("section"))
  cleanups.push(bind(region.part("region", {}), el), () => region.destroy())
  const id = toaster("Saved")
  const root = el.appendChild(document.createElement("li"))
  const settled = {
    transitionProperty: "height",
    playState: "finished",
    finished: Promise.resolve(),
  } as unknown as Animation
  let reads = 0
  root.getAnimations = () => (++reads > 100 ? [] : [settled])
  cleanups.push(bind(region.part("root", { id }), root))
  await new Promise((resolve) => setTimeout(resolve))
  expect(reads).toBeLessThan(10)
})
