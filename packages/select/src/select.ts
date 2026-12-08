import { LitElement, html, css, nothing } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';

export type SelectSize = 'sm' | 'md' | 'lg';

let selectIdCounter = 0;

/**
 * `<mfp-select>` wraps a native `<select>` element. Children projected into
 * the default slot are forwarded into the real select — usage:
 *
 *   <mfp-select label="Color">
 *     <option value="red">Red</option>
 *     <option value="green">Green</option>
 *   </mfp-select>
 *
 * Using the native control means full keyboard a11y, screen reader support,
 * and mobile-native pickers come for free. The visual chrome (border, focus
 * ring, chevron) is styled via shadow CSS using design tokens.
 *
 * @fires {CustomEvent<{ value: string }>} change - Fired when the user picks an option. `detail.value` is the new value.
 *
 * @slot - `<option>` elements.
 * @csspart label - The visible label.
 * @csspart control - The wrapper around the select and chevron.
 * @csspart select - The native `<select>`.
 * @csspart chevron - The dropdown icon.
 * @csspart error - The error message.
 * @csspart hint - The hint text.
 */
@customElement('mfp-select')
export class MfpSelect extends LitElement {
    /**
     * Sends focus to the inner <select>, so `el.focus()`, autofocus and the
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
            position: relative;
            display: flex;
            align-items: center;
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

        select {
            flex: 1 1 auto;
            min-width: 0;
            appearance: none;
            -webkit-appearance: none;
            background: transparent;
            border: none;
            outline: none;
            font: inherit;
            color: inherit;
            cursor: pointer;
            padding: var(--space-component-sm, 8px) var(--size-spacing-9, 36px)
                var(--space-component-sm, 8px) var(--space-component-md, 12px);
            /* Lets the browser-native dropdown popup follow the page's
               color-scheme. Without this, the option list stays the
               OS-default light even when the page is in dark mode, because
               color-scheme from <html> doesn't always reach native form
               controls inside a shadow DOM. */
            color-scheme: light dark;
        }

        /* The open list draws its surface from color-scheme, which follows
           the OS, while option text inherits the theme's text color. Set
           both from the theme so the list stays readable when the OS and
           the active theme disagree about light and dark. */
        option,
        optgroup {
            background-color: var(--color-background-default, #ffffff);
            color: var(--color-text-default, #111827);
        }

        select:disabled {
            cursor: not-allowed;
        }

        .chevron {
            position: absolute;
            right: var(--space-component-md, 12px);
            top: 50%;
            transform: translateY(-50%);
            width: 1em;
            height: 1em;
            color: var(--color-text-muted, #6b7280);
            pointer-events: none;
        }

        /* Sizes — fall back to medium when no [size] attribute is set */
        :host(:not([size])) select,
        :host([size='md']) select {
            font-size: var(--font-size-base, 16px);
            min-height: var(--size-control-md, 40px);
        }
        :host([size='sm']) select {
            font-size: var(--text-button, 14px);
            min-height: var(--size-control-sm, 32px);
            padding: var(--space-component-xs, 4px) var(--size-spacing-9, 36px)
                var(--space-component-xs, 4px) var(--space-component-md, 12px);
        }
        :host([size='lg']) select {
            font-size: var(--text-body-lg, 18px);
            min-height: var(--size-control-lg, 48px);
            padding: var(--space-component-md, 12px) var(--size-spacing-10, 40px)
                var(--space-component-md, 12px) var(--space-component-lg, 16px);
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

        /* Hide the slot — its children get moved into the native select */
        .options-source {
            display: none;
        }

        @media (prefers-reduced-motion: reduce) {
            .control {
                transition: none;
            }
        }
    `;

    @property({ reflect: true })
    size: SelectSize = 'md';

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

    checkValidity(): boolean {
        return this._internals.checkValidity();
    }

    reportValidity(): boolean {
        return this._internals.reportValidity();
    }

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
     * An explicit `error` wins; otherwise enforce `required`. Passing the inner
     * select as the anchor (once rendered) lets the browser focus it and point
     * its validation message at it when a submit is blocked.
     */
    private _syncValidity() {
        const anchor = this._selectEl ?? undefined;
        if (this.error) {
            this._internals.setValidity({ customError: true }, this.error, anchor);
        } else if (this.required && !this.value) {
            this._internals.setValidity({ valueMissing: true }, 'Please select an option.', anchor);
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
        // After a render the inner select exists and can be the anchor.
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

    private _id = `mfp-select-${++selectIdCounter}`;

    @query('select')
    private _selectEl!: HTMLSelectElement;

    private _onChange = (e: Event) => {
        const select = e.target as HTMLSelectElement;
        this.value = select.value;
        this.dispatchEvent(
            new CustomEvent('change', {
                bubbles: true,
                composed: true,
                detail: { value: select.value },
            }),
        );
    };

    /**
     * Move slotted <option> elements into the real <select> when they change.
     *
     * IMPORTANT: do not use `select.textContent = ''` to clear children. The
     * placeholder ChildPart in the template (`${this.placeholder ? html`...`
     * : nothing}`) leaves invisible Lit marker comment nodes inside the
     * <select> — wiping textContent removes them, and the next Lit re-render
     * crashes trying to find its markers. Instead, tag cloned options with
     * a data attribute on insertion and only remove those on subsequent
     * slot changes.
     */
    private _onSlotChange = (e: Event) => {
        const slot = e.target as HTMLSlotElement;
        const select = this._selectEl;
        if (!select) return;

        const currentValue = this.value;

        // Remove only previously-cloned options (NOT the placeholder, NOT Lit markers)
        select.querySelectorAll('[data-mfp-cloned]').forEach((n) => n.remove());

        const optionLikeNodes = slot
            .assignedNodes({ flatten: true })
            .filter(
                (n): n is HTMLElement =>
                    n.nodeType === Node.ELEMENT_NODE &&
                    ((n as HTMLElement).tagName === 'OPTION' ||
                        (n as HTMLElement).tagName === 'OPTGROUP'),
            );

        for (const node of optionLikeNodes) {
            const clone = node.cloneNode(true) as HTMLElement;
            clone.setAttribute('data-mfp-cloned', '');
            select.appendChild(clone);
        }

        if (currentValue) {
            // Restore the value (property → DOM value)
            select.value = currentValue;
            return;
        }

        // No value set: like a native select, show the option marked `selected`,
        // else the first option (or the placeholder when there is one), and
        // adopt it so the form value matches what is shown.
        const shown = select.value;
        if (shown === currentValue) return;
        // Until the user picks something, that option is also what a form reset returns to.
        if (this._defaultValue === currentValue) this._defaultValue = shown;
        this.value = shown;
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
                <select
                    id=${inputId}
                    part="select"
                    .value=${this.value}
                    name=${this.name}
                    ?disabled=${this._isDisabled}
                    ?required=${this.required}
                    aria-invalid=${invalid ? 'true' : 'false'}
                    aria-describedby=${describedBy ?? nothing}
                    @change=${this._onChange}
                >
                    ${this.placeholder
                        ? html`<option value="" disabled selected hidden data-mfp-placeholder>
                              ${this.placeholder}
                          </option>`
                        : nothing}
                </select>
                <svg
                    class="chevron"
                    part="chevron"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                >
                    <path
                        d="M4 6l4 4 4-4"
                        stroke="currentColor"
                        stroke-width="1.5"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                    />
                </svg>
            </div>
            <div class="options-source">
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
        'mfp-select': MfpSelect;
    }
}
