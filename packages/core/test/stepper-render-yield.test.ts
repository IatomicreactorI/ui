// @vitest-environment jsdom
import { expect, test } from "vitest"
import { stepper } from "../src/components/stepper/stepper"
import { bind, partState } from "../src/foundation/kernel/part"

// Renders each step, then lets the parts made so far go, as a render that
// yields between two steps does before any of them binds.
async function yielding(
  instance: ReturnType<typeof stepper>,
  items: { value: string; disabled?: boolean; completed?: boolean }[]
) {
  const states = []
  for (const item of items) {
    states.push({
      status: partState(instance.part("item", item, true)).status,
      disabled: partState(instance.part("trigger", { value: item.value }, true))
        .disabled,
    })
    await Promise.resolve()
  }
  return states
}

test.each([
  [undefined, ["current", "upcoming", "upcoming"]],
  ["a", ["current", "upcoming", "upcoming"]],
  ["b", ["complete", "current", "upcoming"]],
  ["c", ["complete", "complete", "current"]],
])(
  "steps keep their status when a render yields between them, defaultValue %s",
  async (defaultValue, statuses) => {
    const instance = stepper({ id: "s", defaultValue })
    const states = await yielding(instance, [
      { value: "a" },
      { value: "b" },
      { value: "c" },
    ])
    expect(states.map((state) => state.status)).toEqual(statuses)
  }
)

test("a linear stepper reaches past a completed step rendered before a yield", async () => {
  const instance = stepper({ id: "s", defaultValue: "a" })
  const states = await yielding(instance, [
    { value: "a" },
    { value: "b", completed: true },
    { value: "c" },
    { value: "d" },
  ])
  expect(states.map((state) => state.disabled)).toEqual([
    false,
    false,
    false,
    true,
  ])
})

test("a linear stepper skips a disabled step rendered before a yield", async () => {
  const instance = stepper({ id: "s", defaultValue: "a" })
  const states = await yielding(instance, [
    { value: "a" },
    { value: "b", disabled: true },
    { value: "c" },
  ])
  expect(states.map((state) => state.disabled)).toEqual([false, true, false])
})

test("a step that left a stepper with no triggers no longer counts", async () => {
  const instance = stepper({ id: "s" })
  const [a, b] = ["a", "b"].map((value) => {
    const item = instance.part("item", { value }, true)
    return {
      item,
      unbind: bind(
        item,
        document.body.appendChild(document.createElement("li"))
      ),
    }
  })
  await Promise.resolve()
  expect(partState(b!.item).status).toBe("upcoming")
  a!.unbind()
  await Promise.resolve()
  expect(partState(b!.item).status).toBe("current")
})

// The steps on the page render again, since the one thrown away may have
// taken the current status from them.
test("steps of a render that was thrown away are gone once a step binds", async () => {
  const instance = stepper({ id: "s" })
  await yielding(instance, [{ value: "a" }, { value: "b" }])
  const [x, b] = ["x", "b"].map((value) =>
    instance.part("item", { value }, true)
  )
  partState(x!)
  const marks = () => (instance.get() as { marks: number }).marks
  const before = marks()
  for (const item of [x!, b!]) {
    bind(item, document.body.appendChild(document.createElement("li")))
  }
  await Promise.resolve()
  expect(partState(x!).status).toBe("current")
  expect(partState(b!).status).toBe("upcoming")
  expect(marks()).toBe(before + 1)
})

test("a stepper whose steps all left has no next step", async () => {
  const instance = stepper({ id: "s", defaultValue: "a" })
  const unbinds = ["a", "b"].flatMap((value) => [
    bind(
      instance.part("item", { value }, true),
      document.body.appendChild(document.createElement("li"))
    ),
    bind(
      instance.part("trigger", { value }, true),
      document.body.appendChild(document.createElement("button"))
    ),
  ])
  await Promise.resolve()
  expect(instance.api.next()).toBe(true)
  expect(instance.api.previous()).toBe(true)
  for (const unbind of unbinds) {
    unbind()
  }
  // A read before the parts that left are dropped, like Next rendering.
  partState(instance.part("root"))
  await Promise.resolve()
  expect(partState(instance.part("root")).hasNext).toBe(false)
  expect(instance.api.next()).toBe(false)
})
