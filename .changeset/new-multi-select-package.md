---
'@mfp-design-system/multi-select': minor
'@mfp-design-system/all': minor
'@mfp-design-system/angular': minor
'@mfp-design-system/react': minor
---

New **`@mfp-design-system/multi-select`** package: `<mfp-multi-select>` lets the user pick any number of options from a popup list of checkable options, with each pick shown as a removable chip.

```html
<mfp-multi-select label="Frameworks" name="frameworks">
    <option value="lit" selected>Lit</option>
    <option value="vue">Vue</option>
</mfp-multi-select>
```

`value` is a `string[]` property. It is form-associated and submits one entry per selected value under `name`, like `<select multiple>`; `required`, `error`, `form.reset()` and disabled fieldsets work as on the other form controls. Keyboard: arrow keys, `Home` / `End`, `Space` / `Enter` to toggle, `Escape` to close. `change` fires with `event.detail.value`.

`@mfp-design-system/all` re-exports it, `@mfp-design-system/angular` adds `MfpMultiSelectComponent` to `MFP_FORM_CONTROLS` with a `string[]` model, and `@mfp-design-system/react` adds `MfpMultiSelect`.
