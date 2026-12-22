// @vitest-environment jsdom
import { expect, test } from "vitest"
import { createApp, h, nextTick, type VNode } from "vue"
import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
} from "../src/autocomplete"
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "../src/combobox"
import { Command, CommandInput, CommandItem, CommandList } from "../src/command"
import {
  Select,
  SelectContent,
  SelectInput,
  SelectItem,
  SelectList,
  SelectTrigger,
} from "../src/select"

const settle = async () => {
  await nextTick()
  await new Promise((resolve) => setTimeout(resolve, 20))
}

const keep = () => {}

const fields: [string, () => VNode][] = [
  [
    "Autocomplete",
    () =>
      h(Autocomplete, { value: "x", onValueChange: keep }, () => [
        h(AutocompleteInput, { "aria-label": "Field" }),
        h(AutocompleteContent, null, () =>
          h(AutocompleteList, null, () =>
            h(AutocompleteItem, { value: "a" }, () => "A")
          )
        ),
      ]),
  ],
  [
    "Combobox",
    () =>
      h(Combobox, { query: "x", onQueryChange: keep }, () => [
        h(ComboboxInput, { "aria-label": "Field" }),
        h(ComboboxContent, null, () =>
          h(ComboboxList, null, () =>
            h(ComboboxItem, { value: "a" }, () => "A")
          )
        ),
      ]),
  ],
  [
    "Command",
    () =>
      h(
        Command,
        { "aria-label": "Commands", query: "x", onQueryChange: keep },
        () => [
          h(CommandInput, { "aria-label": "Field" }),
          h(CommandList, null, () => h(CommandItem, { value: "a" }, () => "A")),
        ]
      ),
  ],
  [
    "Select",
    () =>
      h(Select, { defaultOpen: true, query: "x", onQueryChange: keep }, () => [
        h(SelectTrigger, null, () => "Open"),
        h(SelectContent, null, () => [
          h(SelectInput, { "aria-label": "Field" }),
          h(SelectList, null, () => h(SelectItem, { value: "a" }, () => "A")),
        ]),
      ]),
  ],
]

test.each(fields)(
  "a controlled %s field shows the text its owner kept",
  async (_name, render) => {
    const root = document.body.appendChild(document.createElement("div"))
    const app = createApp(render)
    app.mount(root)
    await settle()
    const field =
      document.querySelector<HTMLInputElement>("[aria-label=Field]")!
    for (const text of ["a", "b"]) {
      field.focus()
      field.value += text
      field.dispatchEvent(
        new InputEvent("input", {
          bubbles: true,
          data: text,
          inputType: "insertText",
        })
      )
      await settle()
    }
    expect(field.value).toBe("x")
    app.unmount()
    root.remove()
  }
)
