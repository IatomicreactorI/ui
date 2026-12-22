// @vitest-environment jsdom
import { definePrimitive } from "@ui-sdk/core"
import { setFlagsFromString } from "node:v8"
import { runInNewContext } from "node:vm"
import * as React from "react"
import { createRoot } from "react-dom/client"
import { expect, test } from "vitest"
import { usePart, usePrimitive } from "../src/primitive"

setFlagsFromString("--expose-gc")
const gc = runInNewContext("gc") as () => void

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })

const waveform = definePrimitive({
  name: "waveform",
  state: (_options: { samples?: object }) => ({}),
  api: () => ({}),
  slots: (slot) => ({ root: slot<{}, {}>({}) }),
})

function Waveform({ samples }: { samples: object }) {
  return usePart(usePrimitive(waveform, { samples }), "root", {}, {}, "div")
}

test("a component lets go of its first options once it renders with others", async () => {
  const root = createRoot(
    document.body.appendChild(document.createElement("div"))
  )
  let samples: object | undefined = { channels: [new Float32Array(16)] }
  const first = new WeakRef(samples)
  await React.act(async () => root.render(<Waveform samples={samples!} />))
  samples = undefined
  for (let index = 0; index < 3; index++) {
    await React.act(async () =>
      root.render(<Waveform samples={{ channels: [new Float32Array(16)] }} />)
    )
  }
  await new Promise((resolve) => setTimeout(resolve))
  gc()
  expect(first.deref()).toBeUndefined()
  await React.act(async () => root.unmount())
})
