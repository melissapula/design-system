import { ChangeDetectionStrategy, Component, Input, forwardRef } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import '@mfp-design-system/radio';
import type { MfpRadio } from '@mfp-design-system/radio';
import { MfpValueAccessor } from '@mfp-design-system/angular/value-accessor';

/**
 * Angular wrapper for `<mfp-radio>`. Bind every radio in a group to the same
 * form control; the control's value is the `value` of the checked radio.
 *
 * ```html
 * <mfp-radio formControlName="size" name="size" value="sm" label="Small" />
 * <mfp-radio formControlName="size" name="size" value="lg" label="Large" />
 * ```
 *
 * The forms API writes each new model value to every radio bound to the
 * control, so each one checks itself only when its own value matches.
 */
@Component({
    selector: 'mfp-radio',
    template: '<ng-content />',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => MfpRadioComponent),
            multi: true,
        },
    ],
    host: { '(change)': 'handleValue()' },
})
export class MfpRadioComponent extends MfpValueAccessor<MfpRadio, string> {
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

    writeValue(value: string | null | undefined): void {
        this.el.checked = value === this.el.value;
    }

    handleValue(): void {
        if (this.el.checked) {
            this.onChange(this.el.value);
        }
    }
}
