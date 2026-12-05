export { MfpValueAccessor } from './value-accessor.js';
export * from './components.js';
export { MfpCheckboxComponent } from './checkbox.js';
export { MfpDatePickerComponent } from './date-picker.js';
export { MfpInputComponent } from './input.js';
export { MfpRadioComponent } from './radio.js';
export { MfpRadioGroupComponent } from './radio-group.js';
export { MfpSelectComponent } from './select.js';
export { MfpSwitchComponent } from './switch.js';
export { MfpTextareaComponent } from './textarea.js';

import { MfpCheckboxComponent } from './checkbox.js';
import { MfpDatePickerComponent } from './date-picker.js';
import { MfpInputComponent } from './input.js';
import { MfpRadioComponent } from './radio.js';
import { MfpRadioGroupComponent } from './radio-group.js';
import { MfpSelectComponent } from './select.js';
import { MfpSwitchComponent } from './switch.js';
import { MfpTextareaComponent } from './textarea.js';

/** Every form-control wrapper, for a standalone component's `imports` array. */
export const MFP_FORM_CONTROLS = [
    MfpCheckboxComponent,
    MfpDatePickerComponent,
    MfpInputComponent,
    MfpRadioComponent,
    MfpRadioGroupComponent,
    MfpSelectComponent,
    MfpSwitchComponent,
    MfpTextareaComponent,
] as const;
