---
"@ui-sdk/core": patch
---

A Drawer or sheet that can't be dismissed now gives a little under a swipe down and calls `onDismissAttempt` in Chrome and other browsers that don't bounce past the top of a scroll.
