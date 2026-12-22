---
"@ui-sdk/core": patch
---

A tooltip's first open no longer restyles the whole page: its trigger writes the popover reset ahead of time, as Popover, Hover Card and Dialog triggers do.
