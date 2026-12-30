import { ChangeDetectionStrategy, Component, Input, forwardRef } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import '@mfp-design-system/date-picker';
import type { MfpDatePicker } from '@mfp-design-system/date-picker';
import { MfpValueAccessor } from '@mfp-design-system/angular/value-accessor';

/**
 * Angular wrapper for `<mfp-date-picker>`. Forwards inputs to the element's properties
 * and works as a form control with `formControl`, `formControlName` or
 * `ngModel`. The model value is a string.
 */
@Component({
    selector: 'mfp-date-picker',
    template: '<ng-content />',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => MfpDatePickerComponent),
            multi: true,
        },
    ],
    host: { '(change)': 'handleValue()' },
})
export class MfpDatePickerComponent extends MfpValueAccessor<MfpDatePicker, string> {
    @Input() set name(v: string) {
        this.el.name = v;
    }
    @Input() set label(v: string) {
        this.el.label = v;
    }
    @Input() set placeholder(v: string) {
        this.el.placeholder = v;
    }
    @Input() set calendarLabel(v: string) {
        this.el.calendarLabel = v;
    }
    @Input() set previousMonthLabel(v: string) {
        this.el.previousMonthLabel = v;
    }
    @Input() set nextMonthLabel(v: string) {
        this.el.nextMonthLabel = v;
    }
    @Input() set hint(v: string) {
        this.el.hint = v;
    }
    @Input() set error(v: string) {
        this.el.error = v;
    }
    @Input() set min(v: string) {
        this.el.min = v;
    }
    @Input() set max(v: string) {
        this.el.max = v;
    }
    @Input() set locale(v: string) {
        this.el.locale = v;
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
