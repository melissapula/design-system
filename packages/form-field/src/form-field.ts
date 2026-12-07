import { LitElement, html, css, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';

let fieldIdCounter = 0;

const NATIVE_CONTROL = /^(input|select|textarea)$/i;
const CHECKABLE = /^(checkbox|radio)$/;

/**
 * `<mfp-form-field>` — a labeled wrapper around an arbitrary control.
 *
 * Use this when the control inside doesn't ship its own label/hint/error
 * (e.g., a raw checkbox, radio group, custom date picker). Components like
 * `<mfp-input>` and `<mfp-select>` already have built-in label/hint/error, so
 * you don't need a FormField around them — but you *can* use one for visual
 * consistency if you prefer one composition style across all form rows.
 *
 *   <mfp-form-field label="Subscribe" hint="We'll email twice a week.">
 *     <input type="checkbox" />
 *   </mfp-form-field>
 *
 *   <mfp-form-field label="Date of birth" required error="This field is required.">
 *     <input type="date" />
 *   </mfp-form-field>
 *
 * @slot - The form control to label.
 * @csspart label - The visible label.
 * @csspart control - The wrapper around the slotted control.
 * @csspart error - The error message.
 * @csspart hint - The hint text.
 */
@customElement('mfp-form-field')
export class MfpFormField extends LitElement {
    static override styles = css`
        :host {
            display: block;
            font-family: var(--font-family-sans, system-ui, -apple-system, sans-serif);
            color: var(--color-text-default, #111827);
        }

        label {
            display: block;
            font-size: var(--text-label, 14px);
            font-weight: var(--font-weight-medium, 500);
            line-height: var(--font-line-height-tight, 1.2);
            margin-bottom: var(--space-stack-sm, 8px);
        }

        .required {
            color: var(--color-status-error-solid, #dc2626);
            margin-left: var(--space-inline-xs, 4px);
        }

        .control {
            display: block;
        }

        .hint,
        .error {
            margin: var(--space-stack-sm, 8px) 0 0;
            font-size: var(--text-body-sm, 14px);
            line-height: var(--font-line-height-tight, 1.2);
        }

        .hint {
            color: var(--color-text-muted, #6b7280);
        }

        .error {
            color: var(--color-status-error-solid, #dc2626);
        }

        /* When laid out horizontally (e.g., checkbox next to label) */
        :host([orientation='horizontal']) {
            display: grid;
            grid-template-columns: auto 1fr;
            grid-template-areas:
                'control label'
                '. hint';
            column-gap: var(--space-inline-md, 12px);
            row-gap: var(--space-stack-xs, 4px);
            align-items: center;
        }
        :host([orientation='horizontal']) .control {
            grid-area: control;
        }
        :host([orientation='horizontal']) label {
            grid-area: label;
            margin-bottom: 0;
            font-weight: var(--font-weight-regular, 400);
        }
        :host([orientation='horizontal']) .hint,
        :host([orientation='horizontal']) .error {
            grid-area: hint;
            margin-top: 0;
        }
    `;

    @property()
    label = '';

    @property()
    hint = '';

    @property()
    error = '';

    @property({ type: Boolean, reflect: true })
    required = false;

    @property({ reflect: true })
    orientation: 'vertical' | 'horizontal' = 'vertical';

    private _id = `mfp-form-field-${++fieldIdCounter}`;

    /** The slotted control this field describes, if any. */
    private _control: HTMLElement | null = null;

    /** The native control this field named with `aria-label`, if any. */
    private _namedControl: HTMLElement | null = null;

    /** Whether this field, not the consumer, set the control's `aria-required`. */
    private _ownsRequired = false;

    /**
     * When a control is slotted in, give it an `id`, point the label at it,
     * and sync its accessible description, invalid state and required state.
     * Consumers can drop in a bare `<input>` or `<select>` without setting
     * any ARIA themselves.
     */
    private _onSlotChange = (e: Event) => {
        const slot = e.target as HTMLSlotElement;
        const first = slot
            .assignedElements({ flatten: true })
            .find((el): el is HTMLElement =>
                /^(input|select|textarea|button|mfp-)/i.test(el.tagName),
            );
        if (!first) return;
        if (!first.id) first.id = `${this._id}-control`;
        this._control = first;

        this._nameControl(first);
        this._describeControl(first);
    };

    /*
     * The hint and error render in the shadow root, so the control in the
     * light DOM can't point at them with `aria-describedby`: ids don't
     * resolve across the shadow boundary. The control gets their text as
     * `aria-description` instead, plus `aria-invalid` and `aria-required`.
     */
    private _describeControl(control: HTMLElement) {
        const invalid = this.error.length > 0;
        const description = invalid ? this.error : this.hint;

        if (description) {
            control.setAttribute('aria-description', description);
        } else {
            control.removeAttribute('aria-description');
        }

        if (invalid) {
            control.setAttribute('aria-invalid', 'true');
        } else {
            control.removeAttribute('aria-invalid');
        }

        if (this.required && !control.hasAttribute('aria-required')) {
            control.setAttribute('aria-required', 'true');
            this._ownsRequired = true;
        } else if (!this.required && this._ownsRequired) {
            control.removeAttribute('aria-required');
            this._ownsRequired = false;
        }
    }

    /*
     * The visible <label for> is in the shadow root and can't name a control
     * in the light DOM, so a native control gets the label text as its
     * `aria-label`. A control the consumer already named is left alone, and
     * `mfp-*` controls label themselves.
     */
    private _nameControl(control: HTMLElement) {
        if (control !== this._namedControl) {
            if (!NATIVE_CONTROL.test(control.tagName)) return;
            if (control.hasAttribute('aria-label') || control.hasAttribute('aria-labelledby'))
                return;
            this._namedControl = control;
        }
        if (this.label) {
            control.setAttribute('aria-label', this.label);
        } else {
            control.removeAttribute('aria-label');
        }
    }

    /*
     * A shadow-root <label for> can't point at a control in the light DOM,
     * so clicking the label did nothing. This does what a native label does:
     * focus the control, and toggle it if it's a checkbox or radio.
     */
    private _onLabelClick = () => {
        const control = this._control;
        if (!control || control.matches(':disabled')) return;
        control.focus();
        if (control instanceof HTMLInputElement && CHECKABLE.test(control.type)) control.click();
    };

    override updated(changed: Map<string, unknown>) {
        if (changed.has('label') && this._namedControl) this._nameControl(this._namedControl);
        const describes = changed.has('error') || changed.has('hint') || changed.has('required');
        if (describes && this._control) this._describeControl(this._control);
    }

    override render() {
        const invalid = this.error.length > 0;
        const hintId = `${this._id}-hint`;
        const errorId = `${this._id}-error`;

        return html`
            ${this.label
                ? html`<label part="label" @click=${this._onLabelClick}>
                      ${this.label}
                      ${this.required
                          ? html`<span class="required" aria-hidden="true">*</span>`
                          : nothing}
                  </label>`
                : nothing}
            <div part="control" class="control">
                <slot @slotchange=${this._onSlotChange}></slot>
            </div>
            ${invalid
                ? html`<p part="error" id=${errorId} class="error" role="alert">${this.error}</p>`
                : this.hint
                  ? html`<p part="hint" id=${hintId} class="hint">${this.hint}</p>`
                  : nothing}
        `;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        'mfp-form-field': MfpFormField;
    }
}
