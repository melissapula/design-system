import { LitElement, html, css } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';

let radioIdCounter = 0;

/** What an enclosing `<mfp-radio-group>` tells each of its radios. */
export interface RadioGroupState {
    /** Whether this radio is the group's single Tab stop. */
    tabStop: boolean;
    /** Whether the whole group is disabled. */
    disabled: boolean;
    /** 1-based position in the group, for `aria-posinset`. */
    position: number;
    /** Number of radios in the group, for `aria-setsize`. */
    size: number;
}

/**
 * `<mfp-radio>` — a single radio button. To get single-select behavior
 * across a group, give multiple radios the same `name` attribute and wrap
 * them in a `<fieldset>` with a `<legend>` for accessibility. The browser
 * can't see radios in different shadow roots as one group, so selecting a
 * radio unchecks the others with the same name in the same document or
 * shadow root itself. If any of them is `required`, all of them are invalid
 * until one is checked, as with native radios.
 *
 *   <fieldset>
 *     <legend>Notification preference</legend>
 *     <mfp-radio name="notify" value="email" label="Email"></mfp-radio>
 *     <mfp-radio name="notify" value="sms" label="SMS"></mfp-radio>
 *   </fieldset>
 *
 * Inside `<mfp-radio-group>`, the group owns checked state, focus and the
 * form value, and arrow keys move between radios. Listen to `change` on the
 * group; a grouped radio doesn't fire its own.
 *
 * @fires {CustomEvent<{ checked: boolean; value: string }>} change - Fired when the user selects this radio outside a group. `detail.value` is its value.
 * @fires {CustomEvent<{ value: string }>} mfp-radio-select - Internal: tells the parent `<mfp-radio-group>` this radio was selected. Listen to `change` on the group instead.
 *
 * @slot - The radio label.
 * @csspart ring - The visual radio circle.
 * @csspart label - The label wrapper.
 */
@customElement('mfp-radio')
export class MfpRadio extends LitElement {
    static formAssociated = true;

    static override styles = css`
        :host {
            display: inline-flex;
            align-items: center;
            gap: var(--space-inline-sm, 8px);
            font-family: var(--font-family-sans, system-ui, -apple-system, sans-serif);
            font-size: var(--font-size-base, 16px);
            color: var(--color-text-default, #111827);
            cursor: pointer;
            user-select: none;
        }

        :host([disabled]),
        :host(:disabled) {
            cursor: not-allowed;
            opacity: var(--opacity-disabled, 0.5);
        }

        .ring {
            width: 18px;
            height: 18px;
            flex: none;
            border: 1.5px solid var(--color-border-strong, #9ca3af);
            border-radius: 50%;
            background: var(--color-background-default, #ffffff);
            display: inline-flex;
            align-items: center;
            justify-content: center;
            transition: border-color var(--motion-duration-fast, 150ms)
                var(--motion-easing-standard, ease);
        }

        .dot {
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background: var(--color-brand-primary, #2563eb);
            transform: scale(0);
            transition: transform var(--motion-duration-fast, 150ms)
                var(--motion-easing-standard, ease);
        }

        :host([checked]) .ring {
            border-color: var(--color-brand-primary, #2563eb);
        }
        :host([checked]) .dot {
            transform: scale(1);
        }

        /* One label wraps the input, the visual control and the text, so a click
           on any of them toggles the input. */
        .wrapper {
            display: inline-flex;
            align-items: center;
            gap: inherit;
            cursor: inherit;
        }

        input {
            position: absolute;
            width: 1px;
            height: 1px;
            padding: 0;
            margin: -1px;
            overflow: hidden;
            clip: rect(0, 0, 0, 0);
            border: 0;
        }

        input:focus-visible + .ring {
            outline: var(--focus-ring-width, 2px) var(--focus-ring-style, solid)
                var(--focus-ring-color, #2563eb);
            outline-offset: var(--focus-ring-offset, 2px);
        }

        /* Forced colors replace backgrounds with the page color, which hides
           the checked dot. */
        @media (forced-colors: active) {
            :host([checked]) .ring {
                border-color: Highlight;
            }
            .dot {
                background: Highlight;
            }
        }

        @media (prefers-reduced-motion: reduce) {
            .ring,
            .dot {
                transition: none;
            }
        }
    `;

    @property({ type: Boolean, reflect: true }) checked = false;
    @property({ type: Boolean, reflect: true }) disabled = false;
    @property({ type: Boolean, reflect: true }) required = false;
    @property() name = '';
    @property() value = 'on';
    @property() label = '';

    /**
     * Set by an enclosing `<mfp-radio-group>`; `null` when standalone.
     * @internal
     */
    @state() groupState: RadioGroupState | null = null;

    private _internals: ElementInternals;

    constructor() {
        super();
        this._internals = this.attachInternals();
    }

    get form(): HTMLFormElement | null {
        return this._internals.form;
    }

    checkValidity(): boolean {
        return this._internals.checkValidity();
    }

    /** Move focus to the native radio inside the shadow root. */
    override focus(options?: FocusOptions) {
        this.renderRoot.querySelector('input')?.focus(options);
    }

    private _id = `mfp-radio-${++radioIdCounter}`;

    private get _inGroup(): boolean {
        return this.closest('mfp-radio-group') !== null;
    }

    /** `checked` at first connect, restored by a form reset. */
    private _defaultChecked = false;
    private _hasDefault = false;

    /** True while an ancestor `<fieldset disabled>` or the form disables the host. */
    @state() private _formDisabled = false;

    /** @internal Called by the browser when the owning form resets. */
    formResetCallback() {
        // Inside a group, the group restores its own value and re-checks its radios.
        if (this._inGroup) return;
        this.checked = this._defaultChecked;
    }

    /** @internal Called by the browser when a fieldset or the form disables the host. */
    formDisabledCallback(disabled: boolean) {
        this._formDisabled = disabled;
    }

    /** Standalone radios with this one's name in the same document or shadow root, itself included. */
    private _sameNameRadios(): MfpRadio[] {
        if (!this.name || this._inGroup) return [this];
        const root = this.getRootNode() as Document | ShadowRoot | Element;
        const radios = [
            ...root.querySelectorAll<MfpRadio>(`mfp-radio[name="${CSS.escape(this.name)}"]`),
        ].filter((radio) => !radio._inGroup);
        return radios.includes(this) ? radios : [...radios, this];
    }

    private _syncFormValue() {
        // Inside a group the group submits the value; a grouped radio submits nothing.
        // Standalone radios sharing a name: the form picks up the checked one's value.
        const submits = this.checked && !this._inGroup;
        this._internals.setFormValue(submits ? this.value : null);
    }

    /**
     * Like native radios: if any radio with this name is required and none is
     * checked, each of them is missing a value. A group handles its own validity.
     */
    private _syncValidity() {
        const radios = this._sameNameRadios();
        const missing =
            !this._inGroup && radios.some((r) => r.required) && !radios.some((r) => r.checked);
        if (missing) {
            const anchor = this.shadowRoot?.querySelector('input') ?? undefined;
            this._internals.setValidity(
                { valueMissing: true },
                'Please select one of these options.',
                anchor,
            );
        } else {
            this._internals.setValidity({});
        }
    }

    /** Re-check validity on every radio with this name, since one radio's state affects all. */
    private _syncNameValidity() {
        for (const radio of this._sameNameRadios()) radio._syncValidity();
    }

    override willUpdate(changed: Map<string, unknown>) {
        if (changed.has('checked') || changed.has('value') || changed.has('groupState')) {
            this._syncFormValue();
        }
        if (
            changed.has('checked') ||
            changed.has('required') ||
            changed.has('name') ||
            changed.has('groupState')
        ) {
            this._syncNameValidity();
        }
    }

    override firstUpdated() {
        // Re-anchor on the inner input now that it exists.
        this._syncValidity();
    }

    override connectedCallback() {
        super.connectedCallback();
        if (!this._hasDefault) {
            this._defaultChecked = this.checked;
            this._hasDefault = true;
        }
        this._syncFormValue();
        this._syncNameValidity();
    }

    private _onChange = (e: Event) => {
        const input = e.target as HTMLInputElement;
        if (this._inGroup) {
            // The group decides what is checked and fires the public change event.
            input.checked = this.checked;
            this.dispatchEvent(
                new CustomEvent('mfp-radio-select', {
                    bubbles: true,
                    composed: true,
                    detail: { value: this.value },
                }),
            );
            return;
        }
        this.checked = input.checked;
        // Uncheck sibling radios with the same name in the same root.
        if (this.checked) {
            for (const sib of this._sameNameRadios()) {
                if (sib !== this) sib.checked = false;
            }
        }
        this.dispatchEvent(
            new CustomEvent('change', {
                bubbles: true,
                composed: true,
                detail: { checked: this.checked, value: this.value },
            }),
        );
    };

    override render() {
        const group = this.groupState;
        return html`
            <label class="wrapper">
                <input
                    id=${this._id}
                    type="radio"
                    name=${this.name}
                    .checked=${this.checked}
                    ?disabled=${this.disabled || this._formDisabled || group?.disabled === true}
                    ?required=${this.required}
                    tabindex=${ifDefined(group ? (group.tabStop ? 0 : -1) : undefined)}
                    aria-posinset=${ifDefined(group?.position)}
                    aria-setsize=${ifDefined(group?.size)}
                    @change=${this._onChange}
                />
                <span part="ring" class="ring" aria-hidden="true">
                    <span class="dot"></span>
                </span>
                <span part="label">${this.label ? this.label : html`<slot></slot>`}</span>
            </label>
        `;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        'mfp-radio': MfpRadio;
    }
}
