// The shortcut that moves focus into a toast region. Regions on one page can
// share a key, like the default F6. That key then goes to the region focus is
// in, or else to the one showing the newest toast.
import {
  activeElement,
  matchedShortcut,
} from "../../foundation/platform/platform"
import { registerShortcut } from "../../foundation/shortcuts/shortcuts"

type ShortcutRegion = {
  el: HTMLElement
  keys: string
  // The order of the newest toast it shows, or undefined while it shows none.
  newest: () => number | undefined
  focus: () => void
}

const regions = new Set<ShortcutRegion>()

function regionFor(event: KeyboardEvent, pressed: ShortcutRegion) {
  const doc = pressed.el.ownerDocument
  const active = activeElement(doc)
  let best = pressed
  let newest = pressed.newest() ?? -1
  for (const region of regions) {
    const order = region.newest()
    // A region off the page hears no keys, so it takes them from no other.
    if (
      order === undefined ||
      !region.el.isConnected ||
      region.el.ownerDocument !== doc ||
      !matchedShortcut(event, region.keys)
    ) {
      continue
    }
    if (region.el.contains(active)) {
      return region
    }
    if (order > newest) {
      best = region
      newest = order
    }
  }
  return best
}

function registerToastShortcut(region: ShortcutRegion) {
  regions.add(region)
  const unregister = registerShortcut(
    region.keys,
    (event) => regionFor(event, region).focus(),
    {
      layer: region.el,
      // A function key, like F6, types nothing, so it works from text fields too.
      allowInInput: /^F\d+$/i.test(region.keys) || "modifier",
      when: () => region.newest() !== undefined,
      description: "Move focus to notifications",
    }
  )
  return () => {
    regions.delete(region)
    unregister()
  }
}

export { registerToastShortcut }
