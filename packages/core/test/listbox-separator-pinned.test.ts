// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { createStore } from "../src/foundation/kernel/store"
import { createFilteredListbox, itemKey } from "../src/foundation/lists/listbox"

afterEach(() => document.body.replaceChildren())

test("an option pinned outside the groups doesn't count as one filtering hides", () => {
  const store = createStore({ highlighted: null as string | null }, [
    "highlighted",
  ])
  const box = document.body.appendChild(document.createElement("div"))
  const list = createFilteredListbox({
    store,
    focus: "real",
    items: () => undefined,
    toKey: (value) => itemKey(value),
    filter: () => "contains",
    query: () => "r",
    loop: () => false,
    active: () => true,
    container: () => box,
  })
  const add = (label: string, meta: { group?: string; pinned?: boolean }) =>
    list.register(
      label,
      box.appendChild(document.createElement("div")),
      () => ({
        label,
        value: label,
        ...meta,
      })
    )
  add("Select all", { pinned: true })
  add("Pear", { group: "pome" })
  add("Blueberry", { group: "berries" })
  expect(list.hidesGroup()).toBe(false)
  add("Fig", { group: "other" })
  expect(list.hidesGroup()).toBe(true)
})
