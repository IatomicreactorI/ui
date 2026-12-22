---
"@ui-sdk/core": patch
---

`toast()` on the server no longer keeps the toast. No region there could show it, so the shared queue grew with every request and later requests saw earlier toasts.
