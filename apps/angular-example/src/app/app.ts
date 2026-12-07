import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { inject } from '@angular/core';
import {
    MFP_FORM_CONTROLS,
    MfpColComponent,
    MfpModalComponent,
    MfpRowComponent,
    MfpTabComponent,
    MfpTabPanelComponent,
    MfpTabsComponent,
} from '@mfp-design-system/angular';
/**
 * A sign-up form built only from mfp components, bound with Reactive Forms.
 * Each field shows its error once the user has left it. The form and its state
 * sit in tabs, and a valid submission opens a modal with the submitted value.
 */
@Component({
    selector: 'app-root',
    imports: [
        ReactiveFormsModule,
        MFP_FORM_CONTROLS,
        MfpTabsComponent,
        MfpTabComponent,
        MfpTabPanelComponent,
        MfpModalComponent,
        MfpRowComponent,
        MfpColComponent,
    ],
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './app.html',
    styleUrl: './app.css',
})
export class App {
    private readonly fb = inject(FormBuilder).nonNullable;

    readonly form = this.fb.group({
        name: ['', Validators.required],
        email: ['', [Validators.required, Validators.email]],
        role: ['', Validators.required],
        plan: ['basic'],
        startDate: [''],
        notes: [''],
        newsletter: [false],
        terms: [false, Validators.requiredTrue],
    });

    readonly tab = signal('form');
    readonly submitted = signal<string | null>(null);

    /** The message for a field, or '' while it is untouched or valid. */
    errorFor(field: keyof typeof this.form.controls, message: string): string {
        const control = this.form.controls[field];
        return control.touched && control.invalid ? message : '';
    }

    submit(): void {
        this.form.markAllAsTouched();
        if (this.form.invalid) return;
        this.submitted.set(JSON.stringify(this.form.getRawValue(), null, 2));
    }

    toggleDisabled(): void {
        if (this.form.disabled) {
            this.form.enable();
        } else {
            this.form.disable();
        }
    }
}
