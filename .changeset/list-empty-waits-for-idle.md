---
"@ui-sdk/core": patch
---

The empty part of Combobox, Autocomplete, Select, Command and Trigger Menu no longer says nothing matches while options load or after a load fails: it shows once `status` is `"idle"` and no item matches.
