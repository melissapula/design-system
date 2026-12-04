# @mfp-design-system/angular

Angular wrappers for the mfp form controls. Each wrapper is a standalone component whose selector is the custom element's own tag, so templates stay plain HTML and need no `CUSTOM_ELEMENTS_SCHEMA`. Each one is also a `ControlValueAccessor`, so it works with Reactive Forms (`formControl`, `formControlName`) and template-driven forms (`ngModel`).

Supports Angular 21 and 22. Importing a wrapper registers its custom element.

## Install

```bash
npm install @mfp-design-system/angular @mfp-design-system/tokens
```

## Usage

```ts
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MfpInputComponent, MfpCheckboxComponent } from '@mfp-design-system/angular';

@Component({
    selector: 'app-signup',
    imports: [ReactiveFormsModule, MfpInputComponent, MfpCheckboxComponent],
    template: `
        <form [formGroup]="form">
            <mfp-input label="Email" type="email" formControlName="email" />
            <mfp-checkbox label="I accept the terms" formControlName="terms" />
        </form>
    `,
})
export class SignupComponent {
    readonly form = inject(FormBuilder).nonNullable.group({
        email: ['', [Validators.required, Validators.email]],
        terms: [false, Validators.requiredTrue],
    });
}
```

`MFP_FORM_CONTROLS` imports all seven wrappers at once.

## Wrappers

| Wrapper                  | Element             | Model value | Updates the model on |
| ------------------------ | ------------------- | ----------- | -------------------- |
| `MfpInputComponent`      | `<mfp-input>`       | `string`    | `input`              |
| `MfpTextareaComponent`   | `<mfp-textarea>`    | `string`    | `input`              |
| `MfpSelectComponent`     | `<mfp-select>`      | `string`    | `change`             |
| `MfpDatePickerComponent` | `<mfp-date-picker>` | `string`    | `change`             |
| `MfpCheckboxComponent`   | `<mfp-checkbox>`    | `boolean`   | `change`             |
| `MfpSwitchComponent`     | `<mfp-switch>`      | `boolean`   | `change`             |
| `MfpRadioComponent`      | `<mfp-radio>`       | `string`    | `change`             |

All of them:

- set the element's `disabled` property when the form control is disabled or enabled
- mark the control touched when focus leaves the component
- forward their other inputs (`label`, `hint`, `error`, `required` and so on) to the element's properties

### Radio groups

Bind every radio in a group to the same control. The control's value is the `value` of the checked radio.

```html
<mfp-radio name="plan" value="basic" label="Basic" formControlName="plan" />
<mfp-radio name="plan" value="pro" label="Pro" formControlName="plan" />
```

### Showing errors

The wrappers don't decide when to show an error. Bind `[error]` to a message when the control is touched and invalid:

```html
<mfp-input
    label="Email"
    formControlName="email"
    [error]="form.controls.email.touched && form.controls.email.invalid ? 'Enter a valid email.' : ''"
/>
```

## Example app

`apps/angular-example` in the repository is a sign-up form built from every wrapper. Run it with `pnpm --filter @mfp-design-system/angular-example dev`.
