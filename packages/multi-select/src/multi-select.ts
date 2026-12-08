import { LitElement, css, html, nothing } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';

export type MultiSelectSize = 'sm' | 'md' | 'lg';

interface MultiSelectOption {
    value: string;
    label: string;
    disabled: boolean;
}

let multiSelectIdCounter = 0;

/**
 * `<mfp-multi-select>` lets the user pick any number of options from a list.
 * Options are plain `<option>` children, like a native select:
 *
 *   <mfp-multi-select label="Frameworks" name="frameworks">
 *     <option value="lit" selected>Lit</option>
 *     <option value="vue">Vue</option>
 *     <option value="angular" disabled>Angular</option>
 *   </mfp-multi-select>
 *
 * The trigger opens a listbox of checkable options; picks show as removable
 * chips. Form-associated: it submits one entry per selected value under
 * `name`, like `<select multiple>`.
 *
 * Keyboard, once the list is open:
 *   - ArrowUp / ArrowDown: move between options (disabled ones are skipped)
 *   - Home / End: first / last option
 *   - Space / Enter: toggle the active option
 *   - Escape: close the list (focus returns to the trigger)
 *   - Tab: close the list and move on
 * On the closed trigger, ArrowDown or ArrowUp opens the list.
 *
 * Only direct `<option>` children are read; `<optgroup>` is not supported.
 *
 * @fires {CustomEvent<{ value: string[] }>} change - Fired when the user adds or removes a value. `detail.value` is the new array.
 *
 * @slot - `<option>` elements.
 *
 * @csspart label - The visible label.
 * @csspart control - The bordered box holding the chips and the trigger.
 * @csspart trigger - The button that opens the list.
 * @csspart chip - One selected value.
 * @csspart chip-remove - The button that removes a chip's value.
 * @csspart listbox - The popup list.
 * @csspart option - One option in the list.
 * @csspart error - The error message.
 * @csspart hint - The hint text.
 */
@customElement('mfp-multi-select')
export class MfpMultiSelect extends LitElement {
    /** Sends focus to the trigger, so `el.focus()` and form validation reach it. */
    static override shadowRootOptions: ShadowRootInit = {
        ...LitElement.shadowRootOptions,
        delegatesFocus: true,
    };

    static formAssociated = true;

    static override styles = css`
        :host {
            display: block;
            position: relative;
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
            flex-wrap: wrap;
            align-items: center;
            gap: var(--space-inline-xs, 4px);
            min-height: var(--size-control-md, 40px);
            box-sizing: border-box;
            padding: var(--space-component-xs, 4px) var(--space-component-sm, 8px);
            background: var(--color-background-default, #ffffff);
            border: var(--size-border-width-thin, 1px) solid var(--color-border-default, #e5e7eb);
            border-radius: var(--radius-control, 8px);
            font-size: var(--font-size-base, 16px);
            cursor: pointer;
            transition:
                border-color var(--motion-duration-fast, 150ms) var(--motion-easing-standard, ease),
                box-shadow var(--motion-duration-fast, 150ms) var(--motion-easing-standard, ease);
        }

        :host([size='sm']) .control {
            min-height: var(--size-control-sm, 32px);
            font-size: var(--text-button, 14px);
        }

        :host([size='lg']) .control {
            min-height: var(--size-control-lg, 48px);
            font-size: var(--text-body-lg, 18px);
        }

        .control:hover {
            border-color: var(--color-border-strong, #9ca3af);
        }

        .control:focus-within,
        :host([data-open]) .control {
            border-color: var(--color-brand-primary, #2563eb);
            box-shadow: 0 0 0 3px
                color-mix(in srgb, var(--focus-ring-color, #2563eb) 15%, transparent);
        }

        .control.invalid {
            border-color: var(--color-status-error-solid, #dc2626);
        }

        .control.invalid:focus-within,
        :host([data-open]) .control.invalid {
            box-shadow: 0 0 0 3px
                color-mix(in srgb, var(--color-status-error-solid, #dc2626) 15%, transparent);
        }

        .control.disabled {
            cursor: not-allowed;
        }

        /* Forced colors remove box-shadow, the only focus indicator here. */
        @media (forced-colors: active) {
            .control:focus-within {
                outline: var(--focus-ring-width, 2px) solid Highlight;
                outline-offset: var(--focus-ring-offset, 2px);
            }
        }

        .chip {
            display: inline-flex;
            align-items: center;
            gap: var(--space-inline-xs, 4px);
            max-width: 100%;
            padding: 2px 2px 2px var(--space-component-sm, 8px);
            background: var(--color-brand-primary-subtle, #eff6ff);
            color: var(--color-brand-primary-emphasis, #1e40af);
            border-radius: var(--radius-pill, 9999px);
            font-size: var(--text-body-sm, 14px);
            line-height: var(--font-line-height-tight, 1.2);
            cursor: default;
        }

        .chip-label {
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }

        .chip-remove {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            flex: none;
            width: 20px;
            height: 20px;
            padding: 0;
            border: none;
            border-radius: 50%;
            background: transparent;
            color: inherit;
            cursor: pointer;
        }

        .chip-remove:hover:not(:disabled) {
            background: color-mix(in srgb, currentColor 15%, transparent);
        }

        .chip-remove:focus-visible {
            outline: var(--focus-ring-width, 2px) solid var(--focus-ring-color, #2563eb);
            outline-offset: 1px;
        }

        .chip-remove:disabled {
            cursor: not-allowed;
        }

        .chip-remove svg {
            width: 12px;
            height: 12px;
        }

        .trigger {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: var(--space-inline-sm, 8px);
            flex: 1 1 4rem;
            min-width: 4rem;
            min-height: 24px;
            padding: 0 0 0 var(--space-component-xs, 4px);
            border: none;
            background: transparent;
            color: inherit;
            font: inherit;
            text-align: left;
            cursor: inherit;
        }

        .trigger:focus {
            outline: none;
        }

        .placeholder {
            color: var(--color-text-muted, #6b7280);
        }

        .chevron {
            flex: none;
            margin-left: auto;
            width: 1em;
            height: 1em;
            color: var(--color-text-muted, #6b7280);
            transition: transform var(--motion-duration-fast, 150ms)
                var(--motion-easing-standard, ease);
        }

        :host([data-open]) .chevron {
            transform: rotate(180deg);
        }

        .listbox {
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            z-index: var(--z-dropdown, 400);
            box-sizing: border-box;
            max-height: 16rem;
            margin-top: var(--space-stack-xs, 4px);
            padding: var(--space-component-xs, 4px);
            overflow-y: auto;
            background: var(--color-background-default, #ffffff);
            border: var(--size-border-width-thin, 1px) solid var(--color-border-default, #e5e7eb);
            border-radius: var(--radius-surface, 12px);
            box-shadow: var(--elevation-overlay, 0 4px 12px rgba(0, 0, 0, 0.1));
            outline: none;
        }

        .option {
            display: flex;
            align-items: center;
            gap: var(--space-inline-sm, 8px);
            padding: var(--space-component-sm, 8px);
            border-radius: var(--radius-control, 8px);
            font-size: var(--text-body-md, 16px);
            cursor: pointer;
        }

        .option.active {
            background: var(--color-background-muted, #f3f4f6);
        }

        .listbox:focus-visible .option.active {
            outline: var(--focus-ring-width, 2px) solid var(--focus-ring-color, #2563eb);
            outline-offset: -2px;
        }

        .option[aria-disabled='true'] {
            opacity: var(--opacity-disabled, 0.5);
            cursor: not-allowed;
        }

        .check {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            flex: none;
            width: 16px;
            height: 16px;
            border: var(--size-border-width-thin, 1px) solid var(--color-border-strong, #9ca3af);
            border-radius: 4px;
            background: var(--color-background-default, #ffffff);
            color: var(--color-brand-primary-fg, #ffffff);
        }

        .option[aria-selected='true'] .check {
            background: var(--color-brand-primary, #2563eb);
            border-color: var(--color-brand-primary, #2563eb);
        }

        .check svg {
            width: 12px;
            height: 12px;
        }

        .empty {
            padding: var(--space-component-sm, 8px);
            color: var(--color-text-muted, #6b7280);
            font-size: var(--text-body-sm, 14px);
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

        .options-source {
            display: none;
        }

        .visually-hidden {
            position: absolute;
            width: 1px;
            height: 1px;
            padding: 0;
            margin: -1px;
            overflow: hidden;
            clip: rect(0, 0, 0, 0);
            white-space: nowrap;
            border: 0;
        }

        @media (prefers-reduced-motion: reduce) {
            .control,
            .chevron {
                transition: none;
            }
        }
    `;

    @property({ reflect: true })
    size: MultiSelectSize = 'md';

    /** The selected values, in the order they were picked. Set it as a property. */
    @property({ attribute: false })
    value: string[] = [];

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

    @state() private _open = false;
    @state() private _options: MultiSelectOption[] = [];
    @state() private _activeIndex = -1;
    /** True while an ancestor `<fieldset disabled>` or the form disables the host. */
    @state() private _formDisabled = false;

    /** Value at first connect, restored by a form reset. */
    private _defaultValue: string[] = [];
    private _hasDefault = false;

    private _id = `mfp-multi-select-${++multiSelectIdCounter}`;

    private _internals: ElementInternals;

    constructor() {
        super();
        this._internals = this.attachInternals();
    }

    @query('.trigger')
    private _triggerEl!: HTMLButtonElement;

    @query('.listbox')
    private _listboxEl!: HTMLElement | null;

    /** The associated `<form>`, if any. */
    get form(): HTMLFormElement | null {
        return this._internals.form;
    }

    checkValidity(): boolean {
        return this._internals.checkValidity();
    }

    reportValidity(): boolean {
        return this._internals.reportValidity();
    }

    /** Open the option list. */
    show(): void {
        if (!this._isDisabled) this._open = true;
    }

    /** Close the option list. */
    hide(): void {
        this._open = false;
    }

    /** @internal Called by the browser when the owning form resets. */
    formResetCallback() {
        this.value = [...this._defaultValue];
        this.hide();
    }

    /** @internal Called by the browser when a fieldset or the form disables the host. */
    formDisabledCallback(disabled: boolean) {
        this._formDisabled = disabled;
        if (disabled) this.hide();
    }

    private get _isDisabled(): boolean {
        return this.disabled || this._formDisabled;
    }

    private _syncFormValue() {
        if (!this.name || this.value.length === 0) {
            this._internals.setFormValue(null);
            return;
        }
        const data = new FormData();
        for (const v of this.value) data.append(this.name, v);
        this._internals.setFormValue(data);
    }

    /** An explicit `error` wins; otherwise enforce `required`. */
    private _syncValidity() {
        const anchor = this._triggerEl ?? undefined;
        if (this.error) {
            this._internals.setValidity({ customError: true }, this.error, anchor);
        } else if (this.required && this.value.length === 0) {
            this._internals.setValidity(
                { valueMissing: true },
                'Please select at least one option.',
                anchor,
            );
        } else {
            this._internals.setValidity({});
        }
    }

    override connectedCallback() {
        super.connectedCallback();
        if (!this._hasDefault) {
            this._defaultValue = [...this.value];
            this._hasDefault = true;
        }
        this._syncFormValue();
        document.addEventListener('click', this._onDocClick);
    }

    override disconnectedCallback() {
        super.disconnectedCallback();
        document.removeEventListener('click', this._onDocClick);
    }

    override willUpdate(changed: Map<string, unknown>) {
        if (changed.has('value') || changed.has('name')) this._syncFormValue();
        if (changed.has('_open')) {
            this.toggleAttribute('data-open', this._open);
            if (this._open) this._activeIndex = this._initialActiveIndex();
        }
    }

    override updated(changed: Map<string, unknown>) {
        this._syncValidity();
        if (changed.has('_open') && this._open) this._listboxEl?.focus();
        if (changed.has('_activeIndex') && this._open) {
            this.renderRoot.querySelector('.option.active')?.scrollIntoView?.({ block: 'nearest' });
        }
    }

    private _onDocClick = (e: MouseEvent) => {
        if (this._open && !e.composedPath().includes(this)) this.hide();
    };

    /** Close when focus moves somewhere outside the component, such as on Tab. */
    private _onFocusOut = (e: FocusEvent) => {
        const next = e.relatedTarget as Node | null;
        if (!next) return;
        if (next === this || this.contains(next) || this.renderRoot.contains(next)) return;
        this.hide();
    };

    private _onSlotChange = (e: Event) => {
        const slot = e.target as HTMLSlotElement;
        const options = slot
            .assignedElements({ flatten: true })
            .filter((n): n is HTMLOptionElement => n instanceof HTMLOptionElement);
        this._options = options.map((o) => ({
            value: o.value,
            label: o.label || o.textContent?.trim() || o.value,
            disabled: o.disabled,
        }));
        if (this.value.length > 0) return;
        const marked = options.filter((o) => o.hasAttribute('selected')).map((o) => o.value);
        if (marked.length === 0) return;
        // Until the user picks something, the marked options are also what a reset returns to.
        if (this._defaultValue.length === 0) this._defaultValue = [...marked];
        this.value = marked;
    };

    private _labelFor(value: string): string {
        return this._options.find((o) => o.value === value)?.label ?? value;
    }

    private _isEnabled(index: number): boolean {
        const option = this._options[index];
        return option !== undefined && !option.disabled;
    }

    private _initialActiveIndex(): number {
        const firstSelected = this._options.findIndex(
            (o, i) => this.value.includes(o.value) && this._isEnabled(i),
        );
        if (firstSelected !== -1) return firstSelected;
        return this._options.findIndex((_, i) => this._isEnabled(i));
    }

    /** The next enabled index from `from` in `step` direction, or `from` when there is none. */
    private _nextEnabled(from: number, step: 1 | -1): number {
        for (let i = from + step; i >= 0 && i < this._options.length; i += step) {
            if (this._isEnabled(i)) return i;
        }
        return from;
    }

    private _setValue(next: string[]) {
        this.value = next;
        this.dispatchEvent(
            new CustomEvent('change', {
                bubbles: true,
                composed: true,
                detail: { value: [...next] },
            }),
        );
    }

    private _toggleIndex(index: number) {
        const option = this._options[index];
        if (this._isDisabled || !option || option.disabled) return;
        const { value } = option;
        const next = this.value.includes(value)
            ? this.value.filter((v) => v !== value)
            : [...this.value, value];
        this._setValue(next);
    }

    private _remove(value: string, e: Event) {
        e.stopPropagation();
        if (this._isDisabled) return;
        const index = this.value.indexOf(value);
        this._setValue(this.value.filter((v) => v !== value));
        this.updateComplete.then(() => {
            const removeButtons =
                this.renderRoot.querySelectorAll<HTMLButtonElement>('.chip-remove');
            const target =
                removeButtons[Math.min(index, removeButtons.length - 1)] ?? this._triggerEl;
            target?.focus();
        });
    }

    private _onControlClick = () => {
        if (this._isDisabled) return;
        if (this._open) {
            this.hide();
            return;
        }
        this.show();
    };

    private _onTriggerKeyDown = (e: KeyboardEvent) => {
        if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
        e.preventDefault();
        this.show();
    };

    private _onListboxKeyDown = (e: KeyboardEvent) => {
        switch (e.key) {
            case 'ArrowDown':
                this._activeIndex = this._nextEnabled(this._activeIndex, 1);
                break;
            case 'ArrowUp':
                this._activeIndex = this._nextEnabled(this._activeIndex, -1);
                break;
            case 'Home':
                this._activeIndex = this._nextEnabled(-1, 1);
                break;
            case 'End':
                this._activeIndex = this._nextEnabled(this._options.length, -1);
                break;
            case ' ':
            case 'Enter':
                this._toggleIndex(this._activeIndex);
                break;
            case 'Escape':
                this.hide();
                this._triggerEl?.focus();
                break;
            default:
                return;
        }
        e.preventDefault();
    };

    private _onOptionClick(index: number, e: Event) {
        e.stopPropagation();
        if (!this._isEnabled(index)) return;
        this._activeIndex = index;
        this._toggleIndex(index);
    }

    override render() {
        const invalid = this.error.length > 0;
        const id = this._id;
        const labelId = `${id}-label`;
        const listboxId = `${id}-listbox`;
        const hintId = `${id}-hint`;
        const errorId = `${id}-error`;
        const describedBy = invalid ? errorId : this.hint ? hintId : undefined;
        const disabled = this._isDisabled;
        const hostLabel = this.getAttribute('aria-label');
        const count = this.value.length;

        return html`
            ${this.label
                ? html`<label part="label" id=${labelId} for=${`${id}-trigger`}>
                      ${this.label}
                      ${this.required
                          ? html`<span class="required" aria-hidden="true">*</span>`
                          : nothing}
                  </label>`
                : nothing}
            <div
                part="control"
                class="control ${invalid ? 'invalid' : ''} ${disabled ? 'disabled' : ''}"
                @click=${this._onControlClick}
                @focusout=${this._onFocusOut}
            >
                ${this.value.map(
                    (v) =>
                        html`<span part="chip" class="chip">
                            <span class="chip-label">${this._labelFor(v)}</span>
                            <button
                                type="button"
                                part="chip-remove"
                                class="chip-remove"
                                aria-label=${`Remove ${this._labelFor(v)}`}
                                ?disabled=${disabled}
                                @click=${(e: Event) => this._remove(v, e)}
                            >
                                <svg viewBox="0 0 12 12" fill="none" aria-hidden="true">
                                    <path
                                        d="M3 3l6 6M9 3l-6 6"
                                        stroke="currentColor"
                                        stroke-width="1.5"
                                        stroke-linecap="round"
                                    />
                                </svg>
                            </button>
                        </span>`,
                )}
                <button
                    type="button"
                    id=${`${id}-trigger`}
                    part="trigger"
                    class="trigger"
                    ?disabled=${disabled}
                    aria-haspopup="listbox"
                    aria-expanded=${this._open ? 'true' : 'false'}
                    aria-controls=${listboxId}
                    aria-label=${!this.label && hostLabel ? hostLabel : nothing}
                    aria-invalid=${invalid ? 'true' : 'false'}
                    aria-describedby=${describedBy ?? nothing}
                    @keydown=${this._onTriggerKeyDown}
                >
                    ${count === 0
                        ? html`<span class="placeholder">${this.placeholder}</span>`
                        : html`<span class="visually-hidden">${count} selected</span>`}
                    <svg class="chevron" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <path
                            d="M4 6l4 4 4-4"
                            stroke="currentColor"
                            stroke-width="1.5"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                        />
                    </svg>
                </button>
                ${this._open ? this._renderListbox(listboxId, labelId, hostLabel) : nothing}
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

    private _renderListbox(listboxId: string, labelId: string, hostLabel: string | null) {
        const activeId =
            this._activeIndex >= 0 ? `${this._id}-option-${this._activeIndex}` : undefined;
        return html`<div
            id=${listboxId}
            part="listbox"
            class="listbox"
            role="listbox"
            aria-multiselectable="true"
            aria-labelledby=${this.label ? labelId : nothing}
            aria-label=${!this.label && hostLabel ? hostLabel : nothing}
            aria-activedescendant=${activeId ?? nothing}
            tabindex="-1"
            @keydown=${this._onListboxKeyDown}
            @click=${(e: Event) => e.stopPropagation()}
        >
            ${this._options.length === 0
                ? html`<div class="empty">No options</div>`
                : this._options.map((o, i) => {
                      const selected = this.value.includes(o.value);
                      return html`<div
                          id=${`${this._id}-option-${i}`}
                          part="option"
                          class="option ${i === this._activeIndex ? 'active' : ''}"
                          role="option"
                          aria-selected=${selected ? 'true' : 'false'}
                          aria-disabled=${o.disabled ? 'true' : nothing}
                          @mousedown=${(e: Event) => e.preventDefault()}
                          @click=${(e: Event) => this._onOptionClick(i, e)}
                      >
                          <span class="check" aria-hidden="true">
                              ${selected
                                  ? html`<svg viewBox="0 0 12 12" fill="none">
                                        <path
                                            d="M2.5 6.5l2.5 2.5 4.5-5"
                                            stroke="currentColor"
                                            stroke-width="1.75"
                                            stroke-linecap="round"
                                            stroke-linejoin="round"
                                        />
                                    </svg>`
                                  : nothing}
                          </span>
                          <span>${o.label}</span>
                      </div>`;
                  })}
        </div>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        'mfp-multi-select': MfpMultiSelect;
    }
}
