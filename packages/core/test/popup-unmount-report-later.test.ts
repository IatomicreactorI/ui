// @vitest-environment jsdom
import { afterEach, expect, test, vi } from "vitest"
import { popover } from "../src/components/popover/popover"
import { bind } from "../src/foundation/kernel/part"

globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as never

afterEach(() => {
  vi.restoreAllMocks()
  document.body.replaceChildren()
})

function exitPending(content: Element) {
  const computed = window.getComputedStyle
  const fading: { [key: string | symbol]: string } = {
    transitionDuration: "10s",
    transitionDelay: "0s",
    animationDuration: "0s",
    animationDelay: "0s",
  }
  vi.spyOn(window, "getComputedStyle").mockImplementation((el, pseudo) => {
    const style = computed(el, pseudo)
    if (el !== content) {
      return style
    }
    return new Proxy(style, {
      get: (target, key) => {
        if (key in fading) {
          return fading[key]
        }
        const value = Reflect.get(target, key)
        return typeof value === "function" ? value.bind(target) : value
      },
    })
  })
  Object.assign(content, {
    getAnimations: () => [{ finished: new Promise(() => {}), effect: null }],
  })
}

test("content removed mid-exit reports the close after its cleanup", async () => {
  const trigger = document.body.appendChild(
    Object.assign(document.createElement("button"), { textContent: "Open" })
  )
  const content = document.body.appendChild(document.createElement("div"))
  const completed: boolean[] = []
  const instance = popover({
    id: "p",
    onOpenChangeComplete: (open) => completed.push(open),
  })
  const unbindTrigger = bind(instance.part("trigger"), trigger)
  const unbindContent = bind(instance.part("content"), content)
  instance.api.open()
  await new Promise((resolve) => setTimeout(resolve, 20))
  exitPending(content)
  instance.api.close()
  unbindContent()
  expect(completed).not.toContain(false)
  await Promise.resolve()
  expect(completed).toContain(false)
  unbindTrigger()
  instance.destroy()
})
