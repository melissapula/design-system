import { ChangeDetectionStrategy, Component, Input, forwardRef } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import '@mfp-design-system/switch';
import type { MfpSwitch } from '@mfp-design-system/switch';
import { MfpValueAccessor } from '@mfp-design-system/angular/value-accessor';

/**
 * Angular wrapper for `<mfp-switch>`. Forwards inputs to the element's properties
 * and works as a form control with `formControl`, `formControlName` or
 * `ngModel`. The model value is a boolean (`checked`).
 */
@Component({
    selector: 'mfp-switch',
    template: '<ng-content />',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => MfpSwitchComponent),
            multi: true,
        },
    ],
    host: { '(change)': 'handleValue()' },
})
export class MfpSwitchComponent extends MfpValueAccessor<MfpSwitch, boolean> {
    @Input() set name(v: string) {
        this.el.name = v;
    }
    @Input() set value(v: string) {
        this.el.value = v;
    }
    @Input() set label(v: string) {
        this.el.label = v;
    }
    @Input() set required(v: boolean) {
        this.el.required = v;
    }

    writeValue(value: boolean | null | undefined): void {
        this.el.checked = value === true;
    }

    handleValue(): void {
        this.onChange(this.el.checked);
    }
}
