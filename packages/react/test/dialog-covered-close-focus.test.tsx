// @vitest-environment jsdom
import * as React from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, expect, test } from "vitest"
import { Dialog, DialogContent, DialogTitle } from "../src/dialog"

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
Element.prototype.getAnimations ??= () => []
HTMLElement.prototype.showPopover ??= function () {}
HTMLElement.prototype.hidePopover ??= function () {}
// jsdom has no top layer or layout, so open popovers show and visibility follows display.
document.head.append(
  Object.assign(document.createElement("style"), {
    textContent: "[popover][data-open] { display: block !important }",
  })
)
Element.prototype.checkVisibility ??= function (this: Element) {
  for (let node: Element | null = this; node; node = node.parentElement) {
    if (getComputedStyle(node).display === "none") {
      return false
    }
  }
  return this.isConnected
}

let root: Root | undefined
afterEach(async () => {
  await React.act(async () => root?.unmount())
  document.body.replaceChildren()
})

const settle = () =>
  React.act(() => new Promise((resolve) => setTimeout(resolve, 20)))

function Confirm({ open, onShown }: { open: boolean; onShown: () => void }) {
  React.useLayoutEffect(() => {
    if (open) {
      onShown()
    }
  }, [open])
  return (
    <Dialog open={open}>
      <DialogContent>
        <DialogTitle>Confirm</DialogTitle>
        <input aria-label="Code" />
      </DialogContent>
    </Dialog>
  )
}

function App() {
  const [form, setForm] = React.useState(false)
  const [confirm, setConfirm] = React.useState(false)
  const [covered, setCovered] = React.useState(false)
  return (
    <>
      <button onClick={() => setForm(true)}>Open</button>
      <Dialog open={form && !covered}>
        <DialogContent keepMounted={covered}>
          <DialogTitle>Form</DialogTitle>
          <button onClick={() => setConfirm(true)}>Send</button>
        </DialogContent>
      </Dialog>
      <Confirm open={confirm} onShown={() => setCovered(true)} />
    </>
  )
}

test("a dialog the app closes after another opened over it leaves focus in the one on top", async () => {
  root = createRoot(document.body.appendChild(document.createElement("div")))
  await React.act(async () => root!.render(<App />))
  const button = (name: string) =>
    [...document.querySelectorAll("button")].find(
      (el) => el.textContent === name
    )!
  for (const name of ["Open", "Send"]) {
    button(name).focus()
    await React.act(async () => button(name).click())
    await settle()
  }
  expect(document.activeElement?.getAttribute("aria-label")).toBe("Code")
})
