// A command right after a controlled change, in the same tick, builds on the
// value that change asked for, while reads still report the rendered value.
import { expect, test, vi } from "vitest"
import { createChange } from "../src/foundation/kernel/input-source"
import { definePrimitive } from "../src/foundation/kernel/primitive"

const counter = definePrimitive({
  name: "counter",
  options: { value: "value", onValueChange: "callback" },
  controlled: ["value"],
  sync: (options) =>
    options.value === undefined ? {} : { value: options.value },
  state: (options: {
    value?: number
    onValueChange?: (value: number, details: { cancel: () => void }) => void
  }) => ({ value: options.value ?? 0 }),
  api: (context) => {
    const change = createChange(context)
    return {
      getValue: () => context.store.get().value,
      set: (value: number) => change("value", value, { reason: "imperative" }),
      increment: () =>
        change("value", change.latest("value") + 1, {
          reason: "imperative",
        }),
    }
  },
  slots: () => ({}),
})

test("two increments in one tick build on each other while the owner hasn't rendered", async () => {
  const onValueChange = vi.fn()
  const instance = counter({ id: "twice", value: 0, onValueChange })
  expect(instance.api.increment()).toBe(true)
  expect(instance.api.increment()).toBe(true)
  expect(onValueChange.mock.calls.map(([value]) => value)).toEqual([1, 2])
  expect(instance.api.getValue()).toBe(0)
  instance.setOptions({ id: "twice", value: 2, onValueChange })
  expect(instance.api.increment()).toBe(true)
  expect(onValueChange.mock.lastCall![0]).toBe(3)
  await Promise.resolve()
  expect(instance.api.increment()).toBe(true)
  expect(onValueChange.mock.lastCall![0]).toBe(3)
})

test("asking again for the value a change asked for in the same tick does nothing", () => {
  const onValueChange = vi.fn()
  const instance = counter({ id: "again", value: 0, onValueChange })
  expect(instance.api.set(5)).toBe(true)
  expect(instance.api.set(5)).toBe(false)
  expect(instance.api.set(0)).toBe(true)
  expect(onValueChange).toHaveBeenCalledTimes(2)
})

test("a canceled change leaves the next one on the rendered value", () => {
  const values: number[] = []
  const instance = counter({
    id: "canceled",
    value: 0,
    onValueChange: (value, details) => {
      values.push(value)
      if (value === 1 && values.length === 1) {
        details.cancel()
      }
    },
  })
  expect(instance.api.increment()).toBe(false)
  expect(instance.api.increment()).toBe(true)
  expect(values).toEqual([1, 1])
})

test("a correction the callback asks for is what the next command builds on", () => {
  const values: number[] = []
  const instance: ReturnType<typeof counter> = counter({
    id: "corrected",
    value: 0,
    onValueChange: (value) => {
      values.push(value)
      if (value > 3) {
        instance.api.set(3)
      }
    },
  })
  instance.api.set(5)
  instance.api.increment()
  expect(values).toEqual([5, 3, 4])
})
