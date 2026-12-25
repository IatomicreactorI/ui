// Compiled by `pnpm typecheck`, never run. Each `@ts-expect-error` fails the
// build if its line stops being an error.
import type { AutocompleteOptions } from "../src/components/autocomplete/autocomplete"
import type { ComboboxOptions } from "../src/components/combobox/combobox"
import type { CommandOptions } from "../src/components/command/command"
import type { ListboxOptions } from "../src/components/listbox/listbox-root"
import type { SelectOptions } from "../src/components/select/select"
import type { ListboxBehaviorOptions } from "../src/foundation/lists/listbox-behavior"

type User = { id: number; name: string }

declare const fruits: readonly { value: string; label: string }[]
declare const groups: readonly {
  type: "group"
  label: string
  items: readonly string[]
}[]

const combobox: ComboboxOptions<string> = { items: fruits, emptyItems: groups }
const select: SelectOptions<string> = { items: fruits, emptyItems: groups }
const autocomplete: AutocompleteOptions = { items: fruits, emptyItems: groups }
const command: CommandOptions = { items: fruits, emptyItems: groups }
const listbox: ListboxOptions<string> = { items: groups }
const behavior: ListboxBehaviorOptions<{ highlighted: string | null }> = {
  key: "highlighted",
  items: () => fruits,
}

declare const users: readonly { value: User; label: string }[]
declare function valueOf<T>(options: ComboboxOptions<T>): T
const inferred = valueOf({ items: users })
const user: User = inferred

declare const unlabelled: readonly { value: string }[]
// @ts-expect-error An item needs a label.
const missing: ComboboxOptions<string> = { items: unlabelled }

export {
  autocomplete,
  behavior,
  combobox,
  command,
  listbox,
  missing,
  select,
  user,
}
