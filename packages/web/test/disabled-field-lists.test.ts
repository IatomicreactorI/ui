// @vitest-environment jsdom
import { afterAll, afterEach, beforeAll, expect, test } from "vitest"
import { defineAutocompleteElements } from "../src/autocomplete"
import { defineComboboxElements } from "../src/combobox"
import { defineFieldElements } from "../src/field"
import { defineSelectElements } from "../src/select"

const wait = () => new Promise((resolve) => setTimeout(resolve, 20))

const formValues = new Map<HTMLElement, unknown>()
const problems = new Map<HTMLElement, string[]>()
const { setFormValue, setValidity } = ElementInternals.prototype
const owners = new WeakMap<ElementInternals, HTMLElement>()
const { attachInternals } = HTMLElement.prototype

beforeAll(() => {
  Element.prototype.getAnimations ??= () => []
  HTMLElement.prototype.attachInternals = function () {
    const internals = attachInternals.call(this)
    owners.set(internals, this)
    return internals
  }
  ElementInternals.prototype.setFormValue = function (value) {
    formValues.set(owners.get(this)!, value)
  }
  ElementInternals.prototype.setValidity = function (flags = {}) {
    problems.set(
      owners.get(this)!,
      Object.keys(flags).filter(
        (flag) => flags[flag as keyof ValidityStateFlags]
      )
    )
  }
  defineFieldElements()
  defineSelectElements()
  defineComboboxElements()
  defineAutocompleteElements()
})

afterAll(() => {
  HTMLElement.prototype.attachInternals = attachInternals
  ElementInternals.prototype.setFormValue = setFormValue
  ElementInternals.prototype.setValidity = setValidity
})

afterEach(() => {
  document.body.replaceChildren()
  formValues.clear()
  problems.clear()
})

const components = {
  select: `
    <ui-select name="fruit" default-value="apple" required>
      <ui-select-trigger><button><ui-select-value></ui-select-value></button></ui-select-trigger>
      <ui-select-content hidden>
        <ui-select-item value="apple">Apple</ui-select-item>
      </ui-select-content>
    </ui-select>`,
  combobox: `
    <ui-combobox name="fruit" default-value="apple" required>
      <ui-combobox-input><input /></ui-combobox-input>
      <ui-combobox-trigger><button aria-label="Show"></button></ui-combobox-trigger>
      <ui-combobox-content hidden>
        <ui-combobox-list>
          <ui-combobox-item value="apple">Apple</ui-combobox-item>
        </ui-combobox-list>
      </ui-combobox-content>
    </ui-combobox>`,
  autocomplete: `
    <ui-autocomplete name="fruit" default-value="Apple" required>
      <ui-autocomplete-input><input /></ui-autocomplete-input>
      <ui-autocomplete-trigger><button aria-label="Show"></button></ui-autocomplete-trigger>
      <ui-autocomplete-content hidden>
        <ui-autocomplete-list>
          <ui-autocomplete-item value="Apple">Apple</ui-autocomplete-item>
        </ui-autocomplete-list>
      </ui-autocomplete-content>
    </ui-autocomplete>`,
}

for (const [name, markup] of Object.entries(components)) {
  test(`a disabled field disables the ${name} inside it, which then submits and requires nothing`, async () => {
    document.body.innerHTML = `<ui-field disabled><ui-field-label>Fruit</ui-field-label>${markup}</ui-field>`
    await wait()
    const el = document.querySelector<HTMLElement>(`ui-${name}`)!
    const disabled = () =>
      [...el.querySelectorAll<HTMLButtonElement>("input, button")].map(
        (control) => control.disabled
      )
    expect(disabled().length).toBeGreaterThan(0)
    expect(disabled().every(Boolean)).toBe(true)
    expect(formValues.get(el) ?? null).toBe(null)
    expect(problems.get(el) ?? []).toEqual([])

    document.querySelector("ui-field")!.removeAttribute("disabled")
    await wait()
    expect(disabled().some(Boolean)).toBe(false)
  })
}
