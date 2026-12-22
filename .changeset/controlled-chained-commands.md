---
"@ui-sdk/core": patch
---

A command run right after a controlled change, in the same tick, now builds on the value that change asked for instead of the one still rendered. A controlled Image Cropper's `setCrop` then `flip` keeps the new crop, a controlled checkbox toggled twice ends unchecked, and a popup's `open()` then `toggle()` closes. Getters like `getValue()` still report the rendered value. `createChange` returns `change.latest(key)` for primitives of your own, and `createSelection` takes a `latest` option.
