---
"@ui-sdk/core": patch
---

`createStickToBottom` keeps following through a scroll up that no reader made, like the position the browser cuts short when content shrinks and grows back within one frame. Call `release()` before scrolling the log up from code.
