// Steps on a controlled value, twice in one tick, build on the value the
// first asked for, while reads still report the rendered value.
import { expect, test, vi } from "vitest"
import { numberInput } from "../src/components/number-input/number-input"
import { pagination } from "../src/components/pagination/pagination"
import { slider } from "../src/components/slider/slider"

test("a controlled number input incremented twice asks for 1, then 2", () => {
  const onValueChange = vi.fn()
  const instance = numberInput({ id: "n", value: 0, onValueChange })
  expect(instance.api.increment()).toBe(true)
  expect(instance.api.increment()).toBe(true)
  expect(onValueChange.mock.calls.map(([value]) => value)).toEqual([1, 2])
  expect(instance.api.getValue()).toBe(0)
})

test("a controlled pagination stepped next twice asks for page 2, then 3", () => {
  const onPageChange = vi.fn()
  const instance = pagination({
    id: "p",
    pageCount: 5,
    page: 1,
    onPageChange,
  })
  expect(instance.api.next()).toBe(true)
  expect(instance.api.next()).toBe(true)
  expect(onPageChange.mock.calls.map(([page]) => page)).toEqual([2, 3])
  expect(instance.api.getPage()).toBe(1)
})

test("a controlled slider adjusted by a screen reader commits what it asked for", () => {
  const onValueCommit = vi.fn()
  const instance = slider({ id: "s", value: 50, onValueCommit })
  instance.api.internal.adjust(0, 60, new Event("input"))
  expect(onValueCommit.mock.lastCall?.[0]).toBe(60)
  expect(instance.api.getValue()).toBe(50)
})
