// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { createVirtualizer } from "../src/index"

let cleanups: (() => void)[] = []
afterEach(() => {
  cleanups.forEach((cleanup) => cleanup())
  cleanups = []
  document.body.innerHTML = ""
})

// A 384px scroller whose scroll position can be set, as jsdom has no layout.
// `box` is the size the page gave the rows' box, `rows.size()` unless a test
// holds it back like a slow renderer.
function setup(
  horizontal = false,
  { keys, box }: { keys?: string[]; box?: { size?: number } } = {}
) {
  const rows = createVirtualizer({
    count: () => 2000,
    estimate: () => 32,
    key: keys && ((index) => keys[index]),
    horizontal,
  })
  const el = document.createElement("div")
  let at = 0
  const size = () => box?.size ?? rows.size()
  const end = () => Math.max(0, size() - 384)
  const [client, scrollSize, position] = horizontal
    ? ["clientWidth", "scrollWidth", "scrollLeft"]
    : ["clientHeight", "scrollHeight", "scrollTop"]
  Object.defineProperties(el, {
    [client]: { get: () => 384 },
    [scrollSize]: { get: () => Math.max(384, size()) },
    [position]: {
      get: () => at,
      set: (value: number) => {
        at = Math.max(0, Math.min(value, end()))
      },
    },
  })
  el.scrollTo = ((options: ScrollToOptions) => {
    Object.assign(el, {
      [position]: (horizontal ? options.left : options.top) ?? at,
    })
  }) as typeof el.scrollTo
  document.body.append(el)
  cleanups.push(rows.connect(el))
  // Rows estimated at 32px that measure 95px, each measured as it renders.
  const rendered = new Set<string>()
  const render = () => {
    let next = rows.items().find(({ key }) => !rendered.has(key))
    while (next) {
      const row = document.createElement("div")
      row.getBoundingClientRect = () => ({ height: 95, width: 95 }) as DOMRect
      el.append(row)
      rendered.add(next.key)
      cleanups.push(rows.measure(next.index, row))
      next = rows.items().find(({ key }) => !rendered.has(key))
    }
  }
  render()
  const offset = () => at
  const edgeOf = (index: number) => {
    const item = rows.items().find((row) => row.index === index)!
    return { start: item.start - at, end: item.start + item.size - at }
  }
  return { rows, el, render, offset, edgeOf }
}

const frame = () => new Promise((resolve) => requestAnimationFrame(resolve))

test("scrollToIndex reaches the last row when the rows measure bigger than their estimate", () => {
  const { rows, render, edgeOf } = setup()
  rows.scrollToIndex(1999)
  render()
  expect(rows.items().at(-1)!.index).toBe(1999)
  expect(edgeOf(1999).end).toBe(384)
})

test("scrollToIndex reaches the last row of a horizontal list", () => {
  const { rows, render, edgeOf } = setup(true)
  rows.scrollToIndex(1999)
  render()
  expect(edgeOf(1999).end).toBe(384)
})

test("scrollToIndex keeps its row at the end as the rows in view above it measure", () => {
  const { rows, render, edgeOf } = setup()
  rows.scrollToIndex(1000, { align: "end" })
  render()
  expect(edgeOf(1000).end).toBe(384)
})

test("scrollToIndex keeps its row centered as the rows around it measure", () => {
  const { rows, render, edgeOf } = setup()
  rows.scrollToIndex(1000, { align: "center" })
  render()
  const { start, end } = edgeOf(1000)
  expect((start + end) / 2).toBe(192)
})

test("a scroll after the jump stops following its row", () => {
  const { rows, el, render, offset } = setup()
  rows.scrollToIndex(1000, { align: "start" })
  render()
  const jumped = offset()
  el.scrollTop = jumped - 1000
  el.dispatchEvent(new Event("scroll"))
  render()
  // Rows measured above the fold still keep what's in view still, a few
  // rows' worth, but the scroller doesn't go back to the row.
  expect(offset()).toBeLessThan(jumped - 500)
})

test("a jump follows its row by key when the rows sort", () => {
  const keys = Array.from({ length: 2000 }, (_, index) => `row-${index}`)
  const { rows, render, offset } = setup(false, { keys })
  rows.scrollToIndex(1000, { align: "start" })
  render()
  keys.reverse()
  rows.refresh()
  render()
  const row = rows.items().find((item) => item.key === "row-1000")!
  expect(row.index).toBe(999)
  expect(row.start - offset()).toBe(0)
})

test("a jump stops when the app scrolls before the scroll event comes", () => {
  const { rows, el, render, offset } = setup()
  rows.scrollToIndex(1000, { align: "start" })
  render()
  el.scrollTop = 1000
  // A row resizes before the scroll event.
  const row = document.createElement("div")
  row.getBoundingClientRect = () => ({ height: 120, width: 120 }) as DOMRect
  cleanups.push(rows.measure(rows.items()[0].index, row))
  expect(offset()).toBe(1000)
})

test("a second scrollToIndex to the row the jump aims at keeps following it", () => {
  const { rows, render, edgeOf } = setup()
  rows.scrollToIndex(1999)
  rows.scrollToIndex(1999)
  render()
  expect(edgeOf(1999).end).toBe(384)
})

test("a jump to the end waits for a renderer that grows the box a few frames late", async () => {
  const box: { size?: number } = {}
  const { rows, render, edgeOf } = setup(false, { box })
  box.size = rows.size()
  rows.scrollToIndex(1999)
  render()
  await frame()
  await frame()
  box.size = rows.size()
  await frame()
  await frame()
  expect(edgeOf(1999).end).toBe(384)
})

test("a jump started from an ancestor's capture key handler isn't dropped by that key", () => {
  const { rows, el, render, edgeOf } = setup()
  const parent = document.createElement("div")
  document.body.append(parent)
  parent.append(el)
  parent.addEventListener("keydown", () => rows.scrollToIndex(1999), {
    capture: true,
  })
  const row = el.firstElementChild!
  row.dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }))
  render()
  expect(edgeOf(1999).end).toBe(384)
})

test("a key pressed in a list inside a shadow root stops the jump", () => {
  const host = document.createElement("div")
  document.body.append(host)
  const shadow = host.attachShadow({ mode: "open" })
  const { rows, el, render, offset } = setup()
  shadow.append(el)
  rows.scrollToIndex(1000, { align: "end" })
  el.firstElementChild!.dispatchEvent(
    new KeyboardEvent("keydown", { key: "a", bubbles: true, composed: true })
  )
  render()
  // Followed, the row would stay at the end as the rows above it in view grow.
  const row = rows.items().find((item) => item.index === 1000)
  expect(row && row.start + row.size - offset()).not.toBe(384)
})
