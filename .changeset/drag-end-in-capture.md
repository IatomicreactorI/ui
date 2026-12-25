---
"@ui-sdk/core": patch
---

A drag ends when its pointer lifts or the browser cancels it, even inside a parent that stops `pointerup` or `pointercancel`, so a Slider, Color Picker, Number Input, Image Cropper, Resizable, Scroll Area or Toast, or a drag of your own on `bindDrag`, `createReorder` and the other drag behaviors, no longer keeps following a pointer that let go.
