// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { listbox } from "../src/components/listbox/listbox-root"
import { createStore } from "../src/foundation/kernel/store"
import { createFilteredListbox, itemKey } from "../src/foundation/lists/listbox"
import { mount } from "../src/testing/mount"

const mounts: { unmount: () => void }[] = []
afterEach(() => {
  mounts.splice(0).forEach((mounted) => mounted.unmount())
  document.body.replaceChildren()
})

async function fruits() {
  const view = mount(
    listbox,
    {},
    `<root aria-label="Fruit">
      <item value="apple">Apple</item>
      <item value="banana" hidden>Banana</item>
      <div hidden><item value="blueberry">Blueberry</item></div>
      <item value="date">Date</item>
    </root>`
  )
  mounts.push(view)
  view.part("item", "apple")!.focus()
  await view.settle()
  return view
}

test("arrow keys skip options the page hides", async () => {
  const view = await fruits()
  await view.keys("ArrowDown")
  expect(document.activeElement?.textContent).toBe("Date")
  await view.keys("ArrowUp")
  expect(document.activeElement?.textContent).toBe("Apple")
})

test("typeahead finds an option the page shows", async () => {
  const view = await fruits()
  await view.keys("d")
  expect(document.activeElement?.textContent).toBe("Date")
})

test("typeahead skips options the page hides", async () => {
  const view = await fruits()
  await view.keys("b")
  expect(document.activeElement?.textContent).toBe("Apple")
})

test("the last option the page shows is the end of the list", () => {
  const store = createStore({ highlighted: null as string | null }, [
    "highlighted",
  ])
  const box = document.body.appendChild(document.createElement("div"))
  let reached = 0
  const list = createFilteredListbox({
    store,
    focus: "real",
    items: () => ["a", "b", "c"],
    toKey: (value) => itemKey(value),
    filter: () => "contains",
    query: () => "",
    loop: () => false,
    active: () => true,
    container: () => box,
    onLastReached: () => reached++,
  })
  for (const value of ["a", "b", "c"]) {
    const el = box.appendChild(document.createElement("div"))
    el.tabIndex = -1
    el.hidden = value === "c"
    list.register(value, el, () => ({ label: value, value }))
  }
  list.move("last")
  expect(store.get().highlighted).toBe("b")
  expect(reached).toBe(1)
})
