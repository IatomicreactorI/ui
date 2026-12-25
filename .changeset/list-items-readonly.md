---
"@ui-sdk/core": patch
"@ui-sdk/svelte": patch
"@ui-sdk/vue": patch
"@ui-sdk/web": patch
---

`items` and `emptyItems` on Combobox, Select, Autocomplete, Command and Listbox take a readonly array, like a list declared `as const`, and a group's `items` can be readonly too.
