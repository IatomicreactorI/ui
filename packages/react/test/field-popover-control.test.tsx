// @vitest-environment jsdom
import * as React from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, expect, test } from "vitest"
import { Field, FieldLabel } from "../src/field"
import { Input } from "../src/input"
import { Popover, PopoverContent, PopoverTrigger } from "../src/popover"

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
Element.prototype.getAnimations ??= () => []
HTMLElement.prototype.showPopover ??= function () {}
HTMLElement.prototype.hidePopover ??= function () {}

let root: Root | undefined

afterEach(async () => {
  await React.act(async () => root?.unmount())
  root = undefined
  document.body.replaceChildren()
})

test("a control inside a popover in a field keeps its own id and name", async () => {
  root = createRoot(document.body.appendChild(document.createElement("div")))
  await React.act(async () =>
    root!.render(
      <Field>
        <FieldLabel>Message</FieldLabel>
        <Input />
        <Popover defaultOpen>
          <PopoverTrigger>Add emoji</PopoverTrigger>
          <PopoverContent>
            <Input aria-label="Search emoji" />
          </PopoverContent>
        </Popover>
      </Field>
    )
  )
  await React.act(async () => new Promise((resolve) => setTimeout(resolve, 10)))
  const [message, search] = document.querySelectorAll("input")
  const label = document.querySelector('[data-slot="field-label"]')!
  expect(search.id).not.toBe(message.id)
  expect(label.getAttribute("for")).not.toBe(search.id)
  expect(search.hasAttribute("aria-labelledby")).toBe(false)
})
