---
"@ui-sdk/core": patch
---

`scrollToIndex` keeps its row where it aimed as the rows around it measure, so a jump to the end of a list whose rows are bigger than their estimate reaches the last row.
