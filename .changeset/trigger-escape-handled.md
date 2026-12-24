---
"@ui-sdk/core": patch
---

Escape on a popup's trigger closes the popup before the trigger's ancestors hear it, so they see it as handled. Tooltip and Hover Card closed only after the key reached the page.
