import { ChangeDetectionStrategy, Component, Input, forwardRef } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import '@mfp-design-system/radio';
import type { MfpRadioGroup } from '@mfp-design-system/radio';
import { MfpValueAccessor } from '@mfp-design-system/angular/value-accessor';

/**
 * Angular wrapper for `<mfp-radio-group>`. Bind the form control to the
 * group, not to its radios; the model value is the checked radio's `value`.
 *
 * ```html
 * <mfp-radio-group label="Size" formControlName="size">
 *   <mfp-radio value="sm" label="Small" />
 *   <mfp-radio value="lg" label="Large" />
 * </mfp-radio-group>
 * ```
 */
@Component({
    selector: 'mfp-radio-group',
    template: '<ng-content />',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => MfpRadioGroupComponent),
            multi: true,
        },
    ],
    host: { '(change)': 'handleValue()' },
})
export class MfpRadioGroupComponent extends MfpValueAccessor<MfpRadioGroup, string> {
    @Input() set name(v: string) {
        this.el.name = v;
    }
    @Input() set label(v: string) {
        this.el.label = v;
    }
    @Input() set required(v: boolean) {
        this.el.required = v;
    }

    writeValue(value: string | null | undefined): void {
        this.el.value = value ?? '';
    }

    handleValue(): void {
        this.onChange(this.el.value);
    }
}
