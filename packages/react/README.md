# @mfp-design-system/react

React components for every mfp custom element, built with `@lit/react`. Each wrapper sets its props as element properties (so arrays, objects and booleans arrive intact) and turns the element's events into typed `onX` props.

The wrappers are generated from each component package's Custom Elements Manifest, so they cover every element and public event and stay in step with the components. Importing a wrapper registers its custom element.

Supports React 17, 18 and 19.

## Install

```bash
npm install @mfp-design-system/react @mfp-design-system/tokens
```

## Usage

```tsx
import '@mfp-design-system/tokens/css';
import '@mfp-design-system/tokens/themes/blue';
import { useState } from 'react';
import { MfpInput, MfpSwitch, MfpTabs, MfpTab, MfpTabPanel } from '@mfp-design-system/react';

export function Settings() {
    const [email, setEmail] = useState('');
    const [alerts, setAlerts] = useState(false);

    return (
        <MfpTabs value="account" onChange={(e) => console.log(e.detail.value)}>
            <MfpTab slot="tab" value="account">
                Account
            </MfpTab>
            <MfpTabPanel value="account">
                <MfpInput label="Email" value={email} onChange={(e) => setEmail(e.detail.value)} />
                <MfpSwitch
                    label="Email alerts"
                    checked={alerts}
                    onChange={(e) => setAlerts(e.detail.checked)}
                />
            </MfpTabPanel>
        </MfpTabs>
    );
}
```

Each component also exports its props type, for example `MfpSwitchProps`.

## Events

Every public event an element fires has a prop named `on` plus the event name in PascalCase. The handler receives the event, typed with its `detail`.

| Event        | Prop          | Fired by                                                                         |
| ------------ | ------------- | -------------------------------------------------------------------------------- |
| `change`     | `onChange`    | checkbox, date-picker, input, radio, radio-group, select, switch, tabs, textarea |
| `input`      | `onInput`     | input, textarea                                                                  |
| `close`      | `onClose`     | alert, modal                                                                     |
| `cancel`     | `onCancel`    | modal                                                                            |
| `dismiss`    | `onDismiss`   | toast                                                                            |
| `mfp-toggle` | `onMfpToggle` | accordion-item                                                                   |
| `step-click` | `onStepClick` | stepper                                                                          |

## Slots

Children go to the element's default slot. For a named slot, set `slot` on the child, as in plain HTML: `<span slot="header">`.

## React 19 without the wrapper

React 19 renders custom elements and sets their properties natively, so `<mfp-switch checked>` works with only the component package imported. You lose the typed props and the `onX` event mapping, so use this package if you want either.

## Server-side rendering

Props that map to element properties, and the event props, are applied after the component mounts, in the browser. Server-rendered HTML contains the tag, any props that aren't element properties (rendered as attributes) and the children. The shadow DOM renders once the component packages load in the browser. Full server rendering of Lit elements in React needs `@lit-labs/ssr-react`, which this package doesn't set up.
