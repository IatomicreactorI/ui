import { expectTypeOf, test } from "vitest"
import {
  toast,
  type ToastPromiseMessage,
  type ToastPromiseMessages,
} from "../src/components/toast/toast"

test("a wrapper typed with ToastPromiseMessages keeps the resolved value's type", () => {
  function saveWith<Value extends { name: string }>(
    run: () => Promise<Value>,
    messages: ToastPromiseMessages<string, Value>
  ) {
    return toast.promise(run, messages)
  }
  saveWith(async () => ({ name: "Report" }), {
    loading: "Saving",
    success: (value) => {
      expectTypeOf(value).toEqualTypeOf<{ name: string }>()
      return `${value.name} saved`
    },
  })
  expectTypeOf<ToastPromiseMessage<string, number>>().toEqualTypeOf<
    ToastPromiseMessages<string, number>["success"] & {}
  >()
})
