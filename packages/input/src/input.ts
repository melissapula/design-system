import { LitElement, html, css, nothing } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';

export type InputSize = 'sm' | 'md' | 'lg';
export type InputType = 'text' | 'email' | 'password' | 'number' | 'search' | 'tel' | 'url';

let inputIdCounter = 0;

/** The `ValidityState` flags a native control can raise on its own. */
const NATIVE_VALIDITY_FLAGS = [
    'valueMissing',
    'typeMismatch',
    'patternMismatch',
    'tooLong',
    'tooShort',
    'rangeUnderflow',
    'rangeOverflow',
    'stepMismatch',
    'badInput',
] as const;

const FALLBACK_INVALID_MESSAGE = 'Please enter a valid value.';

/** Copy a native control's validity into flags `ElementInternals.setValidity` accepts. */
function validityFlags(validity: ValidityState): ValidityStateFlags {
    const flags: ValidityStateFlags = {};
    for (const flag of NATIVE_VALIDITY_FLAGS) {
        if (validity[flag]) flags[flag] = true;
    }
    return flags;
}

/**
 * @fires {CustomEvent<{ value: string }>} input - Fired on every keystroke. `detail.value` is the current value.
 * @fires {CustomEvent<{ value: string }>} change - Mirrors the native `change` event (fired when the value is committed, usually on blur). `detail.value` is the current value.
 *
 * @slot prefix - Content before the input, such as an icon.
 * @slot suffix - Content after the input, such as an icon.
 * @csspart label - The visible label.
 * @csspart control - The wrapper around the input and its prefix and suffix.
 * @csspart input - The native `<input>`.
 * @csspart error - The error message.
 * @csspart hint - The hint text.
 */
@customElement('mfp-input')
export class MfpInput extends LitElement {
    /**
     * Sends focus to the inner <input>, so `el.focus()`, autofocus and the
     * browser's form validation reach it instead of doing nothing.
     */
    static override shadowRootOptions: ShadowRootInit = {
        ...LitElement.shadowRootOptions,
        delegatesFocus: true,
    };

    static override styles = css`
        :host {
            display: block;
            font-family: var(--font-family-sans, system-ui, -apple-system, sans-serif);
            color: var(--color-text-default, #111827);
        }

        :host([disabled]),
        :host(:disabled) {
            opacity: var(--opacity-disabled, 0.5);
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
            display: flex;
            align-items: center;
            gap: var(--space-inline-sm, 8px);
            background: var(--color-background-default, #ffffff);
            border: var(--size-border-width-thin, 1px) solid var(--color-border-default, #e5e7eb);
            border-radius: var(--radius-control, 8px);
            transition:
                border-color var(--motion-duration-fast, 150ms) var(--motion-easing-standard, ease),
                box-shadow var(--motion-duration-fast, 150ms) var(--motion-easing-standard, ease);
        }

        .control:focus-within {
            border-color: var(--color-brand-primary, #2563eb);
            box-shadow: 0 0 0 3px
                color-mix(in srgb, var(--focus-ring-color, #2563eb) 15%, transparent);
        }

        .control.invalid {
            border-color: var(--color-status-error-solid, #dc2626);
        }

        .control.invalid:focus-within {
            box-shadow: 0 0 0 3px
                color-mix(in srgb, var(--color-status-error-solid, #dc2626) 15%, transparent);
        }

        /* Forced colors remove box-shadow, the only focus indicator here. */
        @media (forced-colors: active) {
            .control:focus-within {
                outline: var(--focus-ring-width, 2px) solid Highlight;
                outline-offset: var(--focus-ring-offset, 2px);
            }
        }

        ::slotted([slot='prefix']),
        ::slotted([slot='suffix']) {
            display: inline-flex;
            align-items: center;
            color: var(--color-text-muted, #6b7280);
            flex: none;
        }

        ::slotted([slot='prefix']) {
            padding-left: var(--space-component-md, 12px);
        }
        ::slotted([slot='suffix']) {
            padding-right: var(--space-component-md, 12px);
        }

        input {
            flex: 1 1 auto;
            min-width: 0;
            background: transparent;
            border: none;
            outline: none;
            font: inherit;
            color: inherit;
            padding: var(--space-component-sm, 8px) var(--space-component-md, 12px);
            /* Let browser-native UI on the input (autofill background, date
               picker popup, spelling-error underlines) follow the page's
               color-scheme. */
            color-scheme: light dark;
        }

        input::placeholder {
            color: var(--color-text-muted, #6b7280);
            opacity: var(--opacity-full, 1);
        }

        input:disabled,
        input:read-only {
            cursor: not-allowed;
        }

        /* Sizes — fall back to medium when no [size] attribute is set */
        :host(:not([size])) input,
        :host([size='md']) input {
            font-size: var(--font-size-base, 16px);
            min-height: var(--size-control-md, 40px);
        }
        :host([size='sm']) input {
            font-size: var(--text-button, 14px);
            min-height: var(--size-control-sm, 32px);
            padding: var(--space-component-xs, 4px) var(--space-component-md, 12px);
        }
        :host([size='lg']) input {
            font-size: var(--text-body-lg, 18px);
            min-height: var(--size-control-lg, 48px);
            padding: var(--space-component-md, 12px) var(--space-component-lg, 16px);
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

        @media (prefers-reduced-motion: reduce) {
            .control {
                transition: none;
            }
        }
    `;

    @property({ reflect: true })
    size: InputSize = 'md';

    @property()
    type: InputType = 'text';

    @property()
    value = '';

    @property()
    name = '';

    @property()
    label = '';

    @property()
    placeholder = '';

    @property()
    hint = '';

    @property()
    error = '';

    @property({ type: Boolean, reflect: true })
    disabled = false;

    @property({ type: Boolean, reflect: true })
    readonly = false;

    @property({ type: Boolean, reflect: true })
    required = false;

    static formAssociated = true;

    private _internals: ElementInternals;

    constructor() {
        super();
        this._internals = this.attachInternals();
    }

    /** The associated <form>, if any. */
    get form(): HTMLFormElement | null {
        return this._internals.form;
    }

    /** Run native HTML validation. Mirrors HTMLInputElement.checkValidity(). */
    checkValidity(): boolean {
        return this._internals.checkValidity();
    }

    /** Run validation and show validity UI. */
    reportValidity(): boolean {
        return this._internals.reportValidity();
    }

    private _id = `mfp-input-${++inputIdCounter}`;

    @query('input')
    private _inputEl!: HTMLInputElement | null;

    /** Value at first connect, restored by a form reset. */
    private _defaultValue = '';
    private _hasDefault = false;

    /** True while an ancestor `<fieldset disabled>` or the form disables the host. */
    @state() private _formDisabled = false;

    private get _isDisabled(): boolean {
        return this.disabled || this._formDisabled;
    }

    /** @internal Called by the browser when the owning form resets. */
    formResetCallback() {
        this.value = this._defaultValue;
    }

    /** @internal Called by the browser when a fieldset or the form disables the host. */
    formDisabledCallback(disabled: boolean) {
        this._formDisabled = disabled;
    }

    private _syncFormValue() {
        this._internals.setFormValue(this.value);
        this._syncValidity();
    }

    /**
     * An explicit `error` wins. Otherwise mirror the inner input's own validity
     * (`required`, `type="email"` and so on). Passing the inner input as the anchor lets the browser
     * focus it and point its validation message at it when a submit is
     * blocked. Before the first render there is no inner input, so only
     * `required` is checked.
     */
    private _syncValidity() {
        const control = this._inputEl;
        if (this.error) {
            this._internals.setValidity({ customError: true }, this.error, control ?? undefined);
        } else if (control) {
            this._internals.setValidity(
                validityFlags(control.validity),
                control.validationMessage || FALLBACK_INVALID_MESSAGE,
                control,
            );
        } else if (this.required && !this.value) {
            this._internals.setValidity({ valueMissing: true }, 'Please fill out this field.');
        } else {
            this._internals.setValidity({});
        }
    }

    override willUpdate(changed: Map<string, unknown>) {
        if (changed.has('value')) {
            this._internals.setFormValue(this.value);
        }
    }

    override updated() {
        // The inner input now holds the rendered value and attributes.
        this._syncValidity();
    }

    override connectedCallback() {
        super.connectedCallback();
        if (!this._hasDefault) {
            this._defaultValue = this.value;
            this._hasDefault = true;
        }
        this._syncFormValue();
    }

    private _onInput = (e: Event) => {
        // The native `input` is composed, so it would reach host listeners
        // alongside the CustomEvent below. Only the CustomEvent should.
        e.stopPropagation();
        const input = e.target as HTMLInputElement;
        this.value = input.value;
        this.dispatchEvent(
            new CustomEvent('input', {
                bubbles: true,
                composed: true,
                detail: { value: input.value },
            }),
        );
    };

    private _onChange = (e: Event) => {
        const input = e.target as HTMLInputElement;
        this.value = input.value;
        this.dispatchEvent(
            new CustomEvent('change', {
                bubbles: true,
                composed: true,
                detail: { value: input.value },
            }),
        );
    };

    override render() {
        const invalid = this.error.length > 0;
        const inputId = this._id;
        const hintId = `${inputId}-hint`;
        const errorId = `${inputId}-error`;
        const describedBy = invalid ? errorId : this.hint ? hintId : undefined;

        return html`
            ${this.label
                ? html`<label part="label" for=${inputId}>
                      ${this.label}
                      ${this.required
                          ? html`<span class="required" aria-hidden="true">*</span>`
                          : nothing}
                  </label>`
                : nothing}
            <div part="control" class="control ${invalid ? 'invalid' : ''}">
                <slot name="prefix"></slot>
                <input
                    id=${inputId}
                    part="input"
                    type=${this.type}
                    .value=${this.value}
                    name=${this.name}
                    placeholder=${this.placeholder}
                    ?disabled=${this._isDisabled}
                    ?readonly=${this.readonly}
                    ?required=${this.required}
                    aria-invalid=${invalid ? 'true' : 'false'}
                    aria-describedby=${describedBy ?? nothing}
                    @input=${this._onInput}
                    @change=${this._onChange}
                />
                <slot name="suffix"></slot>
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
        'mfp-input': MfpInput;
    }
}
