---
"@ui-sdk/core": patch
---

A popup whose content leaves the page mid-exit calls `onOpenChangeComplete(false)` a microtask later, outside the framework's cleanup, so it can set state in Solid.
