---
"@ui-sdk/core": patch
---

A Trigger Menu's `choose(value)` chooses only a suggestion the open menu shows for the current query, the way Enter does, not one the query filtered out, one past `maxVisible` or one that left the list. An agent's `choose` also needs the suggestion's rendered, visible element, like a Command's `run`, so its `data-agent-confirm` and other marks are read before it runs.
