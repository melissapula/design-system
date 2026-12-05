# @mfp-design-system/radio

A single radio button. Group multiple together by giving them the same `name`.

```ts
import '@mfp-design-system/radio';
```

```html
<fieldset>
    <legend>Notification preference</legend>
    <mfp-radio name="notify" value="email" label="Email"></mfp-radio>
    <mfp-radio name="notify" value="sms" label="SMS"></mfp-radio>
    <mfp-radio name="notify" value="push" label="Push"></mfp-radio>
</fieldset>
```

Selecting one automatically unchecks the others in the same `name` group. The checked radio's `value` is submitted under `name`. Use `<fieldset>` + `<legend>` for the accessible label of the whole group.

| Attribute                         | Type    | Default              |
| --------------------------------- | ------- | -------------------- |
| `name`, `value`, `label`          | string  | `''` / `'on'` / `''` |
| `checked`, `disabled`, `required` | boolean | `false`              |

Form-associated; fires `change` CustomEvents with `detail.checked` and `detail.value`.

## Radio group

`<mfp-radio-group>` makes its radios one accessible group: `role="radiogroup"` named by `label`, a single Tab stop, and arrow keys that move between radios and check them (skipping disabled ones, with wrap; Home/End jump to the ends). Screen readers announce each radio's position ("2 of 4").

```ts
import '@mfp-design-system/radio'; // registers mfp-radio and mfp-radio-group
```

```html
<mfp-radio-group name="notify" label="Notification preference" value="email">
    <mfp-radio value="email" label="Email"></mfp-radio>
    <mfp-radio value="sms" label="SMS"></mfp-radio>
    <mfp-radio value="push" label="Push"></mfp-radio>
</mfp-radio-group>
```

The group owns the selection: set `value` on the group and listen for its `change` event (`detail.value`). Radios inside a group don't need a `name` and don't fire their own `change`. The group is form-associated and submits `value` under its `name`; `required` makes it invalid until a radio is checked.

| Attribute                | Type    | Default |
| ------------------------ | ------- | ------- |
| `name`, `value`, `label` | string  | `''`    |
| `disabled`, `required`   | boolean | `false` |

Standalone `<mfp-radio name>` radios keep working as before; each one is its own Tab stop.
