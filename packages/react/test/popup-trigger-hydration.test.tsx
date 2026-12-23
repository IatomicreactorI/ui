// @vitest-environment jsdom
import * as React from "react"
import { hydrateRoot, type Root } from "react-dom/client"
import { renderToString } from "react-dom/server"
import { afterEach, expect, test, vi } from "vitest"
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "../src/dialog"
import { Menu, MenuContent, MenuItem, MenuTrigger } from "../src/menu"
import { Popover, PopoverContent, PopoverTrigger } from "../src/popover"

Element.prototype.getAnimations ??= () => []

let root: Root | undefined

afterEach(async () => {
  await React.act(async () => root?.unmount())
  root = undefined
  vi.restoreAllMocks()
  document.body.replaceChildren()
})

// Longer than React's 5ms time slice, so hydration yields between the triggers.
function Slow() {
  const until = performance.now() + 10
  while (performance.now() < until) {}
  return null
}

const names = ["one", "two", "three"]

const popups = {
  dialog: () => (
    <Dialog>
      {names.map((name) => (
        <React.Fragment key={name}>
          <DialogTrigger>{name}</DialogTrigger>
          <Slow />
        </React.Fragment>
      ))}
      <DialogContent>
        <DialogTitle>Details</DialogTitle>
      </DialogContent>
    </Dialog>
  ),
  popover: () => (
    <Popover>
      {names.map((name) => (
        <React.Fragment key={name}>
          <PopoverTrigger>{name}</PopoverTrigger>
          <Slow />
        </React.Fragment>
      ))}
      <PopoverContent>Details</PopoverContent>
    </Popover>
  ),
  menu: () => (
    <Menu>
      {names.map((name) => (
        <React.Fragment key={name}>
          <MenuTrigger>{name}</MenuTrigger>
          <Slow />
        </React.Fragment>
      ))}
      <MenuContent>
        <MenuItem>Edit</MenuItem>
      </MenuContent>
    </Menu>
  ),
}

test.each(Object.keys(popups) as (keyof typeof popups)[])(
  "%s triggers hydrate with the server's ids when hydration yields between them",
  async (kind) => {
    const Popup = popups[kind]
    const { promise, resolve } = Promise.withResolvers<void>()
    function App() {
      React.useEffect(resolve, [])
      return <Popup />
    }
    const container = document.body.appendChild(document.createElement("div"))
    container.innerHTML = renderToString(<App />)
    const ids = () =>
      [...container.querySelectorAll("button")].map((button) => button.id)
    const server = ids()
    const errors = vi.spyOn(console, "error").mockImplementation(() => {})
    React.startTransition(() => {
      root = hydrateRoot(container, <App />)
    })
    await promise
    expect(errors.mock.calls).toEqual([])
    expect(ids()).toEqual(server)
  }
)
