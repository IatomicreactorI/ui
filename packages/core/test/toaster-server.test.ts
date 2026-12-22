// @vitest-environment node
import { expect, test } from "vitest"
import { createToaster } from "../src/components/toast/toaster"

test("a toast raised on the server isn't kept in the queue", () => {
  const toaster = createToaster()
  const id = toaster("Couldn't load invoices")
  expect(typeof document).toBe("undefined")
  expect(typeof id).toBe("string")
  expect(toaster.toasts()).toEqual([])
  expect(toaster.update(id, "Loaded")).toBe(false)
})
