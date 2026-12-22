// @vitest-environment jsdom
// Commands in one tick on a controlled tree or calendar build on what the last
// one asked for, while getters still report the rendered value.
import { expect, test, vi } from "vitest"
import { calendar } from "../src/components/calendar/calendar"
import { tree } from "../src/components/tree/tree"

test("a controlled tree expands two branches in one tick and keeps both", () => {
  const onExpandedChange = vi.fn()
  const instance = tree({
    id: "t",
    items: [
      { value: "a", label: "A", children: [{ value: "a1", label: "A1" }] },
      { value: "b", label: "B", children: [{ value: "b1", label: "B1" }] },
    ],
    expanded: [],
    onExpandedChange,
  })
  expect(instance.api.expand("a")).toBe(true)
  expect(instance.api.expand("b")).toBe(true)
  expect(instance.api.toggle("a")).toBe(true)
  expect(onExpandedChange.mock.calls.map(([expanded]) => expanded)).toEqual([
    ["a"],
    ["a", "b"],
    ["b"],
  ])
  expect(instance.api.getExpanded()).toEqual([])
})

test("a controlled calendar's next twice in one tick moves two months", () => {
  const onMonthChange = vi.fn()
  const instance = calendar({ id: "c", month: "2026-10", onMonthChange })
  expect(instance.api.next()).toBe(true)
  expect(instance.api.next()).toBe(true)
  expect(onMonthChange.mock.calls.map(([month]) => month)).toEqual([
    "2026-11",
    "2026-12",
  ])
  expect(instance.api.getMonth()).toBe("2026-10")
})
