# @mfp-design-system/alert

An alert banner using the status color tokens. Optional heading + dismiss button.

```html
<mfp-alert>Heads up, here's a message.</mfp-alert>
<mfp-alert variant="success">Saved successfully.</mfp-alert>
<mfp-alert variant="error" heading="Couldn't save" dismissible>Try again in a moment.</mfp-alert>
```

| Attribute       | Type                                          | Default     |
| --------------- | --------------------------------------------- | ----------- |
| `variant`       | `'info' \| 'success' \| 'warning' \| 'error'` | `'info'`    |
| `heading`       | `string`                                      | `''`        |
| `dismissible`   | `boolean`                                     | `false`     |
| `dismiss-label` | `string`                                      | `'Dismiss'` |

Message content goes in the default slot. For `warning` and `error` the inner body has `role="alert"`, which interrupts the screen reader; for `info` and `success` it has `role="status"`, which waits for a pause.

### Events

- `close` — fires when the dismiss button is clicked. It is cancelable. If no listener calls `preventDefault()`, the alert sets its own `hidden` attribute. It never removes itself from the DOM, so a framework that rendered it stays in control. Clear `hidden` to show it again.

### Controlled usage

To own the alert's visibility, keep it in your state and remove it when `close` fires. Calling `preventDefault()` stops the alert from also hiding itself, so your state stays the single source of truth.

React, with `@mfp-design-system/react`:

```tsx
function SaveError() {
    const [showError, setShowError] = useState(true);
    if (!showError) return null;
    return (
        <MfpAlert
            variant="error"
            dismissible
            onClose={(e) => {
                e.preventDefault();
                setShowError(false);
            }}
        >
            Try again in a moment.
        </MfpAlert>
    );
}
```

Angular, with `MfpAlertComponent` from `@mfp-design-system/angular`:

```html
@if (showError) {
<mfp-alert
    variant="error"
    [dismissible]="true"
    (close)="$event.preventDefault(); showError = false"
>
    Try again in a moment.
</mfp-alert>
}
```

To keep the element mounted and toggle it instead, bind `hidden` (`hidden={!show}` in React, `[hidden]="!show"` in Angular).
