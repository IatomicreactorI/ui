// @vitest-environment jsdom
import { afterEach, beforeAll, expect, test, vi } from "vitest"
import { createVirtualizer } from "../src/index"

// jsdom has no find in page: stand in for it.
beforeAll(() => {
  Element.prototype.scrollIntoView ??= () => {}
  Object.defineProperty(HTMLElement.prototype, "onbeforematch", {
    value: null,
    writable: true,
    configurable: true,
  })
})

let cleanups: (() => void)[] = []
afterEach(() => {
  cleanups.forEach((cleanup) => cleanup())
  cleanups = []
  document.body.innerHTML = ""
})

// A 300px wide right to left scroller, as jsdom has no layout: scrollLeft runs from 0 to negative.
function scroller(contentWidth: () => number) {
  const el = document.createElement("div")
  el.style.direction = "rtl"
  let at = 0
  Object.defineProperties(el, {
    clientWidth: { get: () => 300 },
    scrollWidth: { get: () => Math.max(300, contentWidth()) },
    scrollLeft: {
      get: () => at,
      set: (value: number) => {
        at = Math.min(0, Math.max(value, 300 - contentWidth()))
      },
    },
  })
  el.scrollTo = ((options: ScrollToOptions) => {
    el.scrollLeft = options.left ?? at
  }) as typeof el.scrollTo
  document.body.append(el)
  return el
}

function setup(connect = { findable: false }) {
  const rows = createVirtualizer({
    count: () => 1000,
    estimate: () => 50,
    horizontal: true,
    overscan: 0,
    findable: (index) => `Row ${index}`,
  })
  const el = scroller(() => rows.size())
  cleanups.push(rows.connect(el, connect))
  const indexes = () => rows.items().map(({ index }) => index)
  return { rows, el, indexes }
}

test("a right to left list scrolled to the middle renders the rows there", () => {
  const { el, indexes } = setup()
  el.scrollLeft = -25000
  el.dispatchEvent(new Event("scroll"))
  expect(indexes()).toEqual([500, 501, 502, 503, 504, 505])
})

test("scrollToIndex in a right to left list scrolls toward the end", () => {
  const { rows, el, indexes } = setup()
  rows.scrollToIndex(800, { align: "start" })
  expect(el.scrollLeft).toBe(-40000)
  expect(indexes()[0]).toBe(800)
})

test("a row above the fold that grows in a right to left list keeps the rows in view still", () => {
  const { rows, el, indexes } = setup()
  rows.scrollToIndex(10, { align: "start" })
  el.dispatchEvent(new Event("scroll"))
  const row = document.createElement("div")
  row.getBoundingClientRect = () => ({ width: 80, height: 40 }) as DOMRect
  cleanups.push(rows.measure(5, row))
  expect(el.scrollLeft).toBe(-530)
  expect(indexes()[0]).toBe(10)
})

test("a find in page match in a right to left list lays its stand-in over the row", async () => {
  const { el } = setup({ findable: true })
  await vi.dynamicImportSettled()
  const match = [
    ...el.querySelectorAll("[data-findable-layer] > div > div"),
  ].find((node) => node.textContent === "Row 998") as HTMLElement
  match.dispatchEvent(new Event("beforematch", { bubbles: true }))
  // The list can't center the second to last row, so it ends 50px from the left edge.
  expect(el.scrollLeft).toBe(-49700)
  expect(match.style).toMatchObject({ left: "50px", width: "50px" })
})
