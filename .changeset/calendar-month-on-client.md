---
"@ui-sdk/core": minor
---

A calendar or date picker with no selection, starting month or `today` renders no month on the server and picks today's month in the browser, so the server's clock never reaches the markup. The calendar's `month` state, `getMonth()` and the heading, Previous, Next and grid parts' `month` are `null` until then.
