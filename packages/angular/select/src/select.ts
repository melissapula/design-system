import { ChangeDetectionStrategy, Component, Input, forwardRef } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import '@mfp-design-system/select';
import type { MfpSelect } from '@mfp-design-system/select';
import { MfpValueAccessor } from '@mfp-design-system/angular/value-accessor';

/**
 * Angular wrapper for `<mfp-select>`. Forwards inputs to the element's properties
 * and works as a form control with `formControl`, `formControlName` or
 * `ngModel`. The model value is a string.
 */
@Component({
    selector: 'mfp-select',
    template: '<ng-content />',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => MfpSelectComponent),
            multi: true,
        },
    ],
    host: { '(change)': 'handleValue()' },
})
export class MfpSelectComponent extends MfpValueAccessor<MfpSelect, string> {
    @Input() set size(v: MfpSelect['size']) {
        this.el.size = v;
    }
    @Input() set name(v: string) {
        this.el.name = v;
    }
    @Input() set label(v: string) {
        this.el.label = v;
    }
    @Input() set placeholder(v: string) {
        this.el.placeholder = v;
    }
    @Input() set hint(v: string) {
        this.el.hint = v;
    }
    @Input() set error(v: string) {
        this.el.error = v;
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
