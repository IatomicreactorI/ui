// @vitest-environment jsdom
import * as React from "react"
import { hydrateRoot, type Root } from "react-dom/client"
import { renderToString } from "react-dom/server"
import { afterEach, expect, test, vi } from "vitest"
import {
  Stepper,
  StepperIndicator,
  StepperItem,
  StepperList,
  StepperTitle,
  StepperTrigger,
} from "../src/stepper"

Element.prototype.getAnimations ??= () => []

let root: Root | undefined

afterEach(async () => {
  await React.act(async () => root?.unmount())
  root = undefined
  vi.restoreAllMocks()
  document.body.replaceChildren()
})

// Longer than React's 5ms time slice, so hydration yields between the steps.
function Slow() {
  const until = performance.now() + 10
  while (performance.now() < until) {}
  return null
}

test.each([undefined, "address", "shipping"])(
  "steps hydrate with the server's status when hydration yields between them, defaultValue %s",
  async (defaultValue) => {
    const { promise, resolve } = Promise.withResolvers<void>()
    function App() {
      React.useEffect(resolve, [])
      return (
        <Stepper aria-label="Checkout" defaultValue={defaultValue}>
          <StepperList>
            {["address", "shipping", "payment"].map((value) => (
              <StepperItem key={value} value={value}>
                <StepperTrigger>
                  <StepperIndicator />
                </StepperTrigger>
                <Slow />
                <StepperTitle>{value}</StepperTitle>
              </StepperItem>
            ))}
          </StepperList>
        </Stepper>
      )
    }
    const container = document.body.appendChild(document.createElement("div"))
    container.innerHTML = renderToString(<App />)
    const errors = vi.spyOn(console, "error").mockImplementation(() => {})
    React.startTransition(() => {
      root = hydrateRoot(container, <App />)
    })
    await promise
    expect(errors.mock.calls).toEqual([])
  }
)
