// @vitest-environment jsdom
import * as React from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, expect, test } from "vitest"
import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteGroup,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompleteSeparator,
} from "../src/autocomplete"

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
Element.prototype.getAnimations ??= () => []

let root: Root | undefined

afterEach(async () => {
  await React.act(async () => root?.unmount())
  root = undefined
  document.body.innerHTML = ""
})

async function separatorHidden(value: string, filter?: false) {
  const container = document.body.appendChild(document.createElement("div"))
  root = createRoot(container)
  await React.act(async () =>
    root!.render(
      <Autocomplete open value={value} filter={filter}>
        <AutocompleteInput aria-label="Fruit" />
        <AutocompleteContent>
          <AutocompleteList>
            <AutocompleteGroup>
              <AutocompleteItem value="Apple">Apple</AutocompleteItem>
              <AutocompleteItem value="Pear">Pear</AutocompleteItem>
            </AutocompleteGroup>
            <AutocompleteSeparator />
            <AutocompleteGroup>
              <AutocompleteItem value="Blueberry">Blueberry</AutocompleteItem>
              <AutocompleteItem value="Strawberry">Strawberry</AutocompleteItem>
            </AutocompleteGroup>
          </AutocompleteList>
        </AutocompleteContent>
      </Autocomplete>
    )
  )
  await React.act(() => new Promise((resolve) => setTimeout(resolve, 20)))
  return container.ownerDocument.querySelector<HTMLElement>(
    '[data-slot="autocomplete-separator"]'
  )!.hidden
}

test("a separator stays while filtering leaves every group shown, and hides once a group goes", async () => {
  expect(await separatorHidden("e")).toBe(false)
  await React.act(async () => root?.unmount())
  expect(await separatorHidden("x", false)).toBe(false)
  await React.act(async () => root?.unmount())
  expect(await separatorHidden("Blue")).toBe(true)
})
