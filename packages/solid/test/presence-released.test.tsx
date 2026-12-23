import { definePrimitive } from "@ui-sdk/core"
import { render } from "@solidjs/web"
import { createMemo, createSignal, flush, Show } from "solid-js"
import { expect, test } from "vitest"
import { usePrimitive } from "../src/use-primitive"

const asked: string[] = []

const panel = definePrimitive({
  name: "presence-released",
  state: (_options: {}) => ({ open: false, title: "" }),
  api: ({ store }) => ({
    rename: (title: string) => store.set({ title }),
  }),
  slots: (slot) => ({
    content: slot<{ who?: string }, { title: string }>({
      props: { who: "string" },
      state: (state) => ({ title: state.title }),
      present: (state, { props }) => {
        asked.push(props.who ?? "")
        return state.open
      },
    }),
  }),
})

test("a reader that lets go of a part's presence isn't asked again", () => {
  let instance!: ReturnType<typeof panel>
  const [shown, setShown] = createSignal(true)
  const root = document.createElement("div")
  const dispose = render(() => {
    const handle = usePrimitive(panel, () => ({}))
    instance = handle.instance
    const Reader = (props: { who: string }) => {
      const present = createMemo(() =>
        handle.present("content", () => ({ who: props.who }))
      )
      return <i>{String(present())}</i>
    }
    return (
      <>
        <Reader who="stays" />
        <Show when={shown()}>
          <Reader who="leaves" />
        </Show>
        <Reader who="last" />
      </>
    )
  }, root)
  flush()
  setShown(false)
  flush()
  asked.length = 0
  instance.api.rename("a")
  flush()
  expect(asked).toContain("stays")
  expect(asked).not.toContain("leaves")
  dispose()
})
