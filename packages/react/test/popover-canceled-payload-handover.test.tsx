// @vitest-environment jsdom
import * as React from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, expect, test } from "vitest"
import {
  createPopoverController,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../src/popover"

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
Element.prototype.getAnimations ??= () => []

let root: Root | undefined
afterEach(async () => {
  await React.act(async () => root?.unmount())
  root = undefined
  document.body.replaceChildren()
})

function pointer(el: Element, types: string[]) {
  for (const type of types) {
    const bubbles = !/enter|leave/.test(type)
    el.dispatchEvent(
      new PointerEvent(type, {
        bubbles,
        cancelable: bubbles,
        pointerType: "mouse",
      })
    )
  }
}

test("canceling onPayloadChange keeps the popover on the first trigger", async () => {
  const popover = createPopoverController<string>()
  const host = document.body.appendChild(document.createElement("div"))
  root = createRoot(host)
  await React.act(async () => {
    root!.render(
      <>
        <PopoverTrigger controller={popover} payload="one">
          One
        </PopoverTrigger>
        <PopoverTrigger controller={popover} payload="two">
          Two
        </PopoverTrigger>
        <Popover
          controller={popover}
          openOnHover
          delay={0}
          closeDelay={2000}
          onPayloadChange={(payload, details) => {
            if (payload === "two") {
              details.cancel()
            }
          }}
        >
          <PopoverContent<string>>
            {(state) => <p>About {state.payload}</p>}
          </PopoverContent>
        </Popover>
      </>
    )
  })
  const [one, two] = host.querySelectorAll("button")
  await React.act(async () => {
    pointer(one, ["pointerover", "pointerenter", "pointermove"])
  })
  expect(document.body.textContent).toContain("About one")
  await React.act(async () => {
    pointer(one, ["pointerout", "pointerleave"])
    pointer(two, ["pointerover", "pointerenter", "pointermove"])
  })
  await React.act(async () => {
    await new Promise((done) => setTimeout(done, 50))
  })
  expect(document.body.textContent).toContain("About one")
  expect(one.getAttribute("aria-expanded")).toBe("true")
  expect(two.getAttribute("aria-expanded")).toBe("false")
})
