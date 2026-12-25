---
"@ui-sdk/core": patch
---

A Trigger Menu controller's `open()` called right after a word types a space before the trigger, so the menu opens instead of leaving the trigger stuck to the word. Where the trigger couldn't match at the caret, `open()` types nothing.
