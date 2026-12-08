# @mfp-design-system/multi-select

A Lit-based `<mfp-multi-select>` web component for picking any number of options from a list. The trigger opens a popup of checkable options, and each pick shows as a removable chip.

## Install

```sh
npm install @mfp-design-system/multi-select @mfp-design-system/tokens
```

## Usage

```ts
import '@mfp-design-system/multi-select';
import '@mfp-design-system/tokens/css';
```

```html
<mfp-multi-select label="Frameworks" name="frameworks" placeholder="Pick any…">
    <option value="lit" selected>Lit</option>
    <option value="vue">Vue</option>
    <option value="angular" disabled>Angular</option>
</mfp-multi-select>
```

Options are plain `<option>` children, read when they are added or removed. Options marked `selected` are the starting value unless `value` is set. `<optgroup>` is not supported.

## API

| Attribute     | Type                   | Default | Description                                 |
| ------------- | ---------------------- | ------- | ------------------------------------------- |
| `size`        | `'sm' \| 'md' \| 'lg'` | `'md'`  | Sizing                                      |
| `name`        | `string`               | `''`    | Form field name                             |
| `label`       | `string`               | `''`    | Visible label                               |
| `placeholder` | `string`               | `''`    | Shown when nothing is selected              |
| `hint`        | `string`               | `''`    | Helper text shown below the control         |
| `error`       | `string`               | `''`    | Error message; also triggers invalid styles |
| `disabled`    | `boolean`              | `false` | Disables the control                        |
| `required`    | `boolean`              | `false` | Requires at least one selection             |

| Property | Type       | Description                                                        |
| -------- | ---------- | ------------------------------------------------------------------ |
| `value`  | `string[]` | Selected values, in the order picked. Property only, no attribute. |

Methods: `show()`, `hide()`, `checkValidity()`, `reportValidity()`, `focus()` (focuses the trigger).

### Events

- `change` fires when the user adds or removes a value. `event.detail.value` is the new array.

### Shadow parts

`label`, `control`, `trigger`, `chip`, `chip-remove`, `listbox`, `option`, `hint`, `error`.

```css
mfp-multi-select::part(chip) {
    background: var(--color-background-muted);
}
```

## Forms

`<mfp-multi-select>` is form-associated via `ElementInternals`:

- Each selected value is submitted as its own entry under `name`, like `<select multiple>`. Read them with `formData.getAll(name)`.
- `required` triggers native `valueMissing` validation when nothing is selected.
- `error` (when set) becomes a custom validity message.
- `form.reset()` restores the starting value; a disabled `<fieldset>` disables it.

## Framework notes

`value` is an array, so bind it as a property: `.value=${[...]}` in Lit, `:value="picks"` in Vue (Vue sets properties on custom elements). In Angular, use `MfpMultiSelectComponent` from `@mfp-design-system/angular` with `formControl`, `formControlName` or `ngModel`; the model is a `string[]`. In React, use `MfpMultiSelect` from `@mfp-design-system/react`.

## Known limitations

- No search or type-ahead filtering yet.
- The list opens below the control with no collision detection.
