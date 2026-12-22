---
"@ui-sdk/core": patch
---

Toast exports `ToastPromiseMessages` and `ToastPromiseMessage`, the types of the messages `toast.promise()` takes, so a function that passes them on can name them and keep the resolved value's type.
