---
"@ui-sdk/core": patch
---

Escape while panning an image cropper in frame mode only cancels the pan, so a dialog around it stays open, as it already did for a drag in box mode.
