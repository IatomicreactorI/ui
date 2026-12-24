---
"@ui-sdk/core": patch
---

Select, Combobox, Autocomplete and Command call `onLoadMore` again when a search comes back to text that already loaded a page, like typing another word and then the first one again.
