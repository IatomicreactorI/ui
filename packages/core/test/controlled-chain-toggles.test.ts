// @vitest-environment jsdom
// Two commands in one tick on a controlled toggle or popup build on each
// other, while its getter still reads the rendered value.
import { expect, test, vi } from "vitest"
import { checkbox } from "../src/components/checkbox/checkbox"
import { popover } from "../src/components/popover/popover"

test("a controlled checkbox toggled twice in one tick asks to check, then to uncheck", () => {
  const onCheckedChange = vi.fn()
  const instance = checkbox({ id: "c", checked: false, onCheckedChange })
  expect(instance.api.toggle()).toBe(true)
  expect(instance.api.toggle()).toBe(true)
  expect(onCheckedChange.mock.calls.map(([checked]) => checked)).toEqual([
    true,
    false,
  ])
  expect(instance.api.getChecked()).toBe(false)
})

test("a controlled popover toggled right after open() asks to close", () => {
  const onOpenChange = vi.fn()
  const instance = popover({ id: "p", open: false, onOpenChange })
  instance.api.open()
  expect(instance.api.toggle()).toBe(true)
  expect(onOpenChange.mock.calls.map(([open]) => open)).toEqual([true, false])
  expect(instance.api.isOpen()).toBe(false)
})
