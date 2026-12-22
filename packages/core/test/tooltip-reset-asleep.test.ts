// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { tooltip } from "../src/components/tooltip/tooltip"
import { mount } from "../src/testing/mount"

const unmounts: (() => void)[] = []
afterEach(() => {
  unmounts.splice(0).forEach((unmount) => unmount())
  document.body.replaceChildren()
})

test("a closed tooltip writes its popover reset before the first open, so opening doesn't restyle the page", async () => {
  const view = mount(
    tooltip,
    {},
    `<div><trigger>Save</trigger><content>Saves the draft</content></div>`
  )
  unmounts.push(view.unmount)
  await new Promise((done) => setTimeout(done))
  expect(view.state.open).toBe(false)
  expect(
    document.getElementById("ui-sdk-popover-reset")?.textContent ?? ""
  ).toContain('[data-slot="tooltip-content"]')
})
