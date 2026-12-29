/*
 * The root entry point re-exports every entry point, so existing imports from
 * '@mfp-design-system/angular' keep working. Import from a component package's
 * own entry point ('@mfp-design-system/angular/input') to bundle only that
 * package. Always re-export through the package name, never a relative path:
 * a relative path would copy the class into this bundle as a second class with
 * the same selector.
 */
export { MfpValueAccessor } from '@mfp-design-system/angular/value-accessor';
export * from './components.js';
export { MfpCheckboxComponent } from '@mfp-design-system/angular/checkbox';
export { MfpDatePickerComponent } from '@mfp-design-system/angular/date-picker';
export { MfpInputComponent } from '@mfp-design-system/angular/input';
export { MfpMultiSelectComponent } from '@mfp-design-system/angular/multi-select';
export { MfpRadioComponent, MfpRadioGroupComponent } from '@mfp-design-system/angular/radio';
export { MfpSelectComponent } from '@mfp-design-system/angular/select';
export { MfpSwitchComponent } from '@mfp-design-system/angular/switch';
export { MfpTextareaComponent } from '@mfp-design-system/angular/textarea';

import { MfpCheckboxComponent } from '@mfp-design-system/angular/checkbox';
import { MfpDatePickerComponent } from '@mfp-design-system/angular/date-picker';
import { MfpInputComponent } from '@mfp-design-system/angular/input';
import { MfpMultiSelectComponent } from '@mfp-design-system/angular/multi-select';
import { MfpRadioComponent, MfpRadioGroupComponent } from '@mfp-design-system/angular/radio';
import { MfpSelectComponent } from '@mfp-design-system/angular/select';
import { MfpSwitchComponent } from '@mfp-design-system/angular/switch';
import { MfpTextareaComponent } from '@mfp-design-system/angular/textarea';

/** Every form-control wrapper, for a standalone component's `imports` array. */
export const MFP_FORM_CONTROLS = [
    MfpCheckboxComponent,
    MfpDatePickerComponent,
    MfpInputComponent,
    MfpMultiSelectComponent,
    MfpRadioComponent,
    MfpRadioGroupComponent,
    MfpSelectComponent,
    MfpSwitchComponent,
    MfpTextareaComponent,
] as const;
