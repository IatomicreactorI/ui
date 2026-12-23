// @vitest-environment jsdom
import { afterEach, expect, test, vi } from "vitest"
import { triggerMenu } from "../src/components/trigger-menu/trigger-menu"
import { bind } from "../src/foundation/kernel/part"
import { createAgent } from "../src/page/agent/agent"

let cleanups: (() => void)[] = []

afterEach(() => {
  cleanups.forEach((cleanup) => cleanup())
  cleanups = []
  document.body.innerHTML = ""
})

function type(field: HTMLTextAreaElement, text: string) {
  field.focus()
  field.value += text
  field.setSelectionRange(field.value.length, field.value.length)
  field.dispatchEvent(new InputEvent("input", { bubbles: true }))
}

function mount() {
  const onSelect = vi.fn()
  const instance = triggerMenu({
    id: "commands",
    triggers: [
      {
        char: "/",
        boundary: "start",
        items: [
          { value: "translate", label: "translate" },
          { value: "wipe", label: "wipe" },
        ],
      },
    ],
    onSelect,
  })
  const field = document.body.appendChild(document.createElement("textarea"))
  field.setAttribute("aria-label", "Message")
  cleanups.push(bind(instance.part("input"), field), () => instance.destroy())
  // Renders the items that match, as a consumer of `state.items` would.
  const rows = new Map<string, () => void>()
  const render = () => {
    const shown = new Set(
      instance.api.internal.listbox.entries().map((entry) => entry.key)
    )
    for (const [value, unbind] of rows) {
      if (!shown.has(value)) {
        unbind()
        rows.delete(value)
      }
    }
    for (const value of shown) {
      if (rows.has(value)) {
        continue
      }
      const el = document.body.appendChild(document.createElement("div"))
      el.textContent = value
      if (value === "wipe") {
        el.setAttribute("data-agent-confirm", "Erases the workspace.")
      }
      const unbind = bind(instance.part("item", { value }), el)
      rows.set(value, () => {
        unbind()
        el.remove()
      })
    }
  }
  cleanups.push(() => rows.forEach((unbind) => unbind()))
  return { field, onSelect, instance, render }
}

test("an agent can't choose a marked suggestion the query filtered out", async () => {
  const { field, onSelect, instance, render } = mount()
  const agent = createAgent()
  expect(
    (await agent.act({ steps: [{ ref: "Message", action: "open" }] })).ok
  ).toBe(true)
  render()
  type(field, "tr")
  render()
  expect(instance.get().query).toBe("tr")
  expect(document.querySelector("[data-agent-confirm]")).toBeNull()
  const outcome = await agent.act({
    steps: [{ ref: "Message", action: "choose", args: ["wipe"] }],
  })
  expect(outcome.ok).toBe(false)
  expect(onSelect).not.toHaveBeenCalled()
  expect(field.value).toBe("/tr")
})

test("choose takes only a suggestion the query shows", () => {
  const { field, onSelect, instance, render } = mount()
  void instance.api.open()
  render()
  type(field, "tr")
  render()
  expect(instance.api.choose("wipe")).toBe(false)
  expect(onSelect).not.toHaveBeenCalled()
  expect(instance.api.choose("translate")).toBe(true)
  expect(onSelect).toHaveBeenCalledTimes(1)
})

test("an agent can't choose a suggestion the menu doesn't render, since its marks can't be read", async () => {
  const { field, onSelect, instance } = mount()
  const agent = createAgent()
  await agent.act({ steps: [{ ref: "Message", action: "open" }] })
  const el = document.body.appendChild(document.createElement("div"))
  el.textContent = "translate"
  cleanups.push(bind(instance.part("item", { value: "translate" }), el))
  const outcome = await agent.act({
    steps: [{ ref: "Message", action: "choose", args: ["wipe"] }],
  })
  expect(outcome.error?.message).toMatch(/^"wipe" isn't shown in /)
  expect(onSelect).not.toHaveBeenCalled()
  expect(field.value).toBe("/")
  const shown = await agent.act({
    steps: [{ ref: "Message", action: "choose", args: ["translate"] }],
  })
  expect(shown.ok).toBe(true)
  expect(onSelect).toHaveBeenCalledTimes(1)
})

test("choose takes no suggestion that left a menu built from its items", () => {
  const onSelect = vi.fn()
  const instance = triggerMenu({
    id: "commands",
    triggers: [{ char: "/", boundary: "start" }],
    onSelect,
  })
  const field = document.body.appendChild(document.createElement("textarea"))
  cleanups.push(bind(instance.part("input"), field), () => instance.destroy())
  void instance.api.open()
  const el = document.body.appendChild(document.createElement("div"))
  el.textContent = "wipe"
  const unbind = bind(instance.part("item", { value: "wipe" }), el)
  expect(instance.api.internal.listbox.find("wipe")).toBeDefined()
  unbind()
  el.remove()
  expect(instance.api.internal.listbox.find("wipe")).toBeDefined()
  expect(instance.api.choose("wipe")).toBe(false)
  expect(onSelect).not.toHaveBeenCalled()
})

test("an agent can't choose a suggestion that is on the page but hidden", async () => {
  const onSelect = vi.fn()
  const instance = triggerMenu({
    id: "commands",
    triggers: [{ char: "/", boundary: "start" }],
    onSelect,
  })
  const field = document.body.appendChild(document.createElement("textarea"))
  field.setAttribute("aria-label", "Message")
  cleanups.push(bind(instance.part("input"), field), () => instance.destroy())
  for (const value of ["translate", "wipe"]) {
    const row = document.body.appendChild(document.createElement("div"))
    row.hidden = value === "wipe"
    const el = row.appendChild(document.createElement("div"))
    el.textContent = value
    cleanups.push(bind(instance.part("item", { value }), el))
  }
  const agent = createAgent()
  await agent.act({ steps: [{ ref: "Message", action: "open" }] })
  const outcome = await agent.act({
    steps: [{ ref: "Message", action: "choose", args: ["wipe"] }],
  })
  expect(outcome.error?.message).toMatch(/^"wipe" isn't shown in /)
  expect(onSelect).not.toHaveBeenCalled()
})
