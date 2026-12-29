# @mfp-design-system/angular

Angular wrappers for every mfp custom element. Each wrapper is a standalone component whose selector is the custom element's own tag, so templates stay plain HTML and need no `CUSTOM_ELEMENTS_SCHEMA`. The form-control wrappers are also `ControlValueAccessor`s, so they work with Reactive Forms (`formControl`, `formControlName`) and template-driven forms (`ngModel`). The rest are listed under [Components](#components).

Supports Angular 21 and 22. Importing a wrapper registers its custom element.

## Install

```bash
npm install @mfp-design-system/angular @mfp-design-system/tokens
```

## Bundle size

An app bundles only the wrappers it imports, and only the element packages those wrappers register. Imports from `@mfp-design-system/angular` are tree-shaken by bundlers that honor the package's `"sideEffects": false`, including the Angular CLI.

Each element package also has its own entry point, which loads no other element package whatever the bundler: `@mfp-design-system/angular/input`, `@mfp-design-system/angular/tabs` (tabs, tab and tab panel), `@mfp-design-system/angular/nav` (nav bar, nav item and side nav), and so on, named after the element package. These need TypeScript's `moduleResolution` set to `bundler` or `node16`.

`MFP_FORM_CONTROLS` and `MFP_COMPONENTS` reference every wrapper in their group, so using either one bundles all of those element packages.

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

## Components

Every element that isn't a form control has a wrapper named after its class plus `Component`: `MfpTabsComponent` for `<mfp-tabs>`, `MfpModalComponent` for `<mfp-modal>`, and so on. `MFP_COMPONENTS` imports all of them at once.

```ts
import { Component, signal } from '@angular/core';
import {
    MfpModalComponent,
    MfpTabComponent,
    MfpTabPanelComponent,
    MfpTabsComponent,
} from '@mfp-design-system/angular';

@Component({
    selector: 'app-settings',
    imports: [MfpTabsComponent, MfpTabComponent, MfpTabPanelComponent, MfpModalComponent],
    template: `
        <mfp-tabs [value]="tab()" (change)="tab.set($any($event).detail.value)">
            <mfp-tab slot="tab" value="profile">Profile</mfp-tab>
            <mfp-tab slot="tab" value="billing">Billing</mfp-tab>
            <mfp-tab-panel value="profile">…</mfp-tab-panel>
            <mfp-tab-panel value="billing">…</mfp-tab-panel>
        </mfp-tabs>
        <mfp-modal [open]="confirming()" (close)="confirming.set(false)">…</mfp-modal>
    `,
})
export class SettingsComponent {
    readonly tab = signal('profile');
    readonly confirming = signal(false);
}
```

### Inputs

Each of the element's writable properties is an `@Input`, typed from the element class, that sets the property. Boolean and number inputs take bound values (`[open]="true"`, `[current]="2"`); with `strictTemplates`, a bare attribute such as `<mfp-modal open>` is a type error.

### Events

- **Single-word events** (`change`, `close`, `cancel`, `dismiss`): bind them directly, as `(change)`. Angular listens on the element. `$event` is typed `Event`; read `detail` with `$any($event).detail` or a cast. These have no `@Output`: an output with the DOM event's own name would receive the wrapper's own listener for that event and re-trigger itself.
- **Kebab-case events** (`mfp-toggle`, `step-click`): bind the camelCase `@Output`, as `(mfpToggle)` or `(stepClick)`. `$event` is the typed `CustomEvent`, for example `CustomEvent<{ open: boolean }>`.

The wrappers are generated from the components' Custom Elements Manifests by `pnpm generate:angular`, so their inputs and outputs follow each component's API.

## Example app

`apps/angular-example` in the repository is a sign-up form built from every form-control wrapper, inside tabs, with a confirmation modal. Run it with `pnpm --filter @mfp-design-system/angular-example dev`.
