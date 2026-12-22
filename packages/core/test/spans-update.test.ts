import { expect, test } from "vitest"
import {
  createSpans,
  type SpanAction,
  type SpansDraft,
} from "../src/foundation/direct-manipulation/spans"
import { definePrimitive } from "../src/foundation/kernel/primitive"

type Event = { id: string; track: string; start: number; end: number }
type State = { events: Event[]; draft: SpansDraft<Event> | null }

function mount() {
  const actions: SpanAction[] = []
  const calendar = definePrimitive({
    name: "calendar",
    options: { events: "value" },
    state: (options: { events: Event[] }): State => ({
      events: options.events,
      draft: null,
    }),
    api: (context) => ({
      spans: createSpans<State, Event>(context, {
        key: "events",
        draft: "draft",
        set: (value, details) => {
          actions.push(details.action)
          context.store.set({ events: value })
          return true
        },
        min: () => 0,
        max: () => 1440,
        step: () => 15,
        minSize: () => 30,
        maxSize: () => 120,
        tracks: () => ["mon"],
        createAutoScroll: false,
        create: (span) => ({ ...span, id: "new" }),
      }),
    }),
    slots: (slot) => ({
      span: slot<{ value: string }>({ props: { value: "string" } }),
    }),
  })
  const instance = calendar({
    id: "c",
    events: [{ id: "a", track: "mon", start: 540, end: 570 }],
  })
  const span = () => instance.get().events[0]
  return { instance, actions, span }
}

test("update keeps a span within maxSize and minSize", () => {
  const { instance, span } = mount()
  expect(instance.api.spans.update("a", { start: 540, end: 900 })).toBe(true)
  expect(span()).toMatchObject({ start: 540, end: 660 })
  expect(instance.api.spans.update("a", { start: 600, end: 615 })).toBe(true)
  expect(span()).toMatchObject({ start: 600, end: 630 })
})

test("update says whether it moved or resized the span", () => {
  const { instance, actions } = mount()
  instance.api.spans.update("a", { end: 600 })
  instance.api.spans.update("a", { start: 510 })
  instance.api.spans.update("a", { start: 600, end: 690 })
  instance.api.spans.update("a", { start: 600, end: 660 })
  expect(actions).toEqual(["resize", "resize", "move", "resize"])
})
