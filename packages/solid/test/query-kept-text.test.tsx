import { render, type JSX } from "@solidjs/web"
import { expect, test } from "vitest"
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

const settle = () => new Promise((resolve) => setTimeout(resolve, 20))

const keep = () => {}

const fields: [string, () => JSX.Element][] = [
  [
    "Autocomplete",
    () => (
      <Autocomplete value="x" onValueChange={keep}>
        <AutocompleteInput aria-label="Field" />
        <AutocompleteContent>
          <AutocompleteList>
            <AutocompleteItem value="a">A</AutocompleteItem>
          </AutocompleteList>
        </AutocompleteContent>
      </Autocomplete>
    ),
  ],
  [
    "Combobox",
    () => (
      <Combobox query="x" onQueryChange={keep}>
        <ComboboxInput aria-label="Field" />
        <ComboboxContent>
          <ComboboxList>
            <ComboboxItem value="a">A</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    ),
  ],
  [
    "Command",
    () => (
      <Command aria-label="Commands" query="x" onQueryChange={keep}>
        <CommandInput aria-label="Field" />
        <CommandList>
          <CommandItem value="a">A</CommandItem>
        </CommandList>
      </Command>
    ),
  ],
  [
    "Select",
    () => (
      <Select defaultOpen query="x" onQueryChange={keep}>
        <SelectTrigger>Open</SelectTrigger>
        <SelectContent>
          <SelectInput aria-label="Field" />
          <SelectList>
            <SelectItem value="a">A</SelectItem>
          </SelectList>
        </SelectContent>
      </Select>
    ),
  ],
]

test.each(fields)(
  "a controlled %s field shows the text its owner kept",
  async (_name, field) => {
    const root = document.body.appendChild(document.createElement("div"))
    const dispose = render(field, root)
    await settle()
    const input =
      document.querySelector<HTMLInputElement>("[aria-label=Field]")!
    for (const text of ["a", "b"]) {
      input.focus()
      input.value += text
      input.dispatchEvent(
        new InputEvent("input", {
          bubbles: true,
          data: text,
          inputType: "insertText",
        })
      )
      await settle()
    }
    expect(input.value).toBe("x")
    dispose()
    root.remove()
  }
)
