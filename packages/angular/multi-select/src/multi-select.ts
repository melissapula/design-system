import { ChangeDetectionStrategy, Component, Input, forwardRef } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import '@mfp-design-system/multi-select';
import type { MfpMultiSelect } from '@mfp-design-system/multi-select';
import { MfpValueAccessor } from '@mfp-design-system/angular/value-accessor';

/**
 * Angular wrapper for `<mfp-multi-select>`. Forwards inputs to the element's
 * properties and works as a form control with `formControl`, `formControlName`
 * or `ngModel`. The model value is a string array.
 */
@Component({
    selector: 'mfp-multi-select',
    template: '<ng-content />',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => MfpMultiSelectComponent),
            multi: true,
        },
    ],
    host: { '(change)': 'handleValue()' },
})
export class MfpMultiSelectComponent extends MfpValueAccessor<MfpMultiSelect, string[]> {
    @Input() set size(v: MfpMultiSelect['size']) {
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

    writeValue(value: string[] | null | undefined): void {
        this.el.value = value ? [...value] : [];
    }

    handleValue(): void {
        this.onChange([...this.el.value]);
    }
}
