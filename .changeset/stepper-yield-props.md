---
"@ui-sdk/core": patch
---

A Stepper's steps also keep their `completed` and `disabled` props through a render that yields between them, and steps that left the page before any step was on it are forgotten once one is.
