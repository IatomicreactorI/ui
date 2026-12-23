---
"@ui-sdk/core": patch
---

An agent can't change a component with `display: contents` whose controls are all inert when another child shows, like a label beside them or a layout wrapper around them. Its parts with a box of their own decide whether it's inert, and its children only when it has none.
