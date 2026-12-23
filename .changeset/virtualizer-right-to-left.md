---
"@ui-sdk/core": patch
---

A horizontal `createVirtualizer` list now works right to left. It renders the rows in view as it scrolls, `scrollToIndex` scrolls toward the end, a row above the fold that resizes keeps the rows in view still, and find in page lays its match over the row.
