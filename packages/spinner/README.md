# @mfp-design-system/spinner

A standalone loading spinner. Inherits `color` from its container, so override via `color: ...` if you want a non-brand spinner.

```html
<mfp-spinner></mfp-spinner>
<mfp-spinner size="lg" label="Saving changes"></mfp-spinner>
<mfp-spinner style="color: #6b7280;"></mfp-spinner>
```

| Attribute | Type                           | Default                                                   |
| --------- | ------------------------------ | --------------------------------------------------------- |
| `size`    | `'sm' \| 'md' \| 'lg' \| 'xl'` | `'md'`                                                    |
| `label`   | `string`                       | `'Loading'` (visually hidden text read by screen readers) |

The label is visually hidden text inside a `role="status"` element. A live region announces its text, not an `aria-label`, so the label is text rather than an attribute.
