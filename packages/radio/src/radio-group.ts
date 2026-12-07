import { LitElement, html, css } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import type { MfpRadio } from './radio.js';

let radioGroupIdCounter = 0;

/**
 * `<mfp-radio-group>` — groups `<mfp-radio>` elements into one accessible
 * radio group with a single Tab stop. The group owns the selection: set
 * `value` on the group, not `checked` on the radios.
 *
 *   <mfp-radio-group name="notify" label="Notification preference">
 *     <mfp-radio value="email" label="Email"></mfp-radio>
 *     <mfp-radio value="sms" label="SMS"></mfp-radio>
 *   </mfp-radio-group>
 *
 * Keyboard: Tab enters on the checked radio (or the first enabled one).
 * Arrow keys move to the next or previous enabled radio and check it, with
 * wrap; Home/End jump to the first/last. Space checks the focused radio.
 *
 * Form-associated: the group submits `value` under its own `name`. Radios
 * inside it don't submit anything themselves.
 *
 * @fires {CustomEvent<{ value: string }>} change - Fired when the user checks a different radio. `detail.value` is the group's new value.
 *
 * @slot - `<mfp-radio>` elements.
 * @csspart label - The group label.
 */
@customElement('mfp-radio-group')
export class MfpRadioGroup extends LitElement {
    static formAssociated = true;

    static override styles = css`
        :host {
            display: block;
            font-family: var(--font-family-sans, system-ui, -apple-system, sans-serif);
        }

        .label {
            display: block;
            margin-bottom: var(--space-stack-sm, 8px);
            font-size: var(--font-size-base, 16px);
            font-weight: var(--font-weight-medium, 500);
            color: var(--color-text-default, #111827);
        }

        .radios {
            display: flex;
            flex-direction: column;
            gap: var(--space-stack-sm, 8px);
        }
    `;

    @property() value = '';
    @property() name = '';
    @property() label = '';
    @property({ type: Boolean, reflect: true }) disabled = false;
    @property({ type: Boolean, reflect: true }) required = false;

    /** Value after the first update (which adopts a pre-checked radio), restored by a form reset. */
    private _defaultValue = '';

    /** True while an ancestor `<fieldset disabled>` or the form disables the host. */
    @state() private _formDisabled = false;

    private _internals: ElementInternals;
    private _labelId = `mfp-radio-group-${++radioGroupIdCounter}-label`;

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

    /** @internal Called by the browser when the owning form resets. */
    formResetCallback() {
        this.value = this._defaultValue;
    }

    /** @internal Called by the browser when a fieldset or the form disables the host. */
    formDisabledCallback(disabled: boolean) {
        this._formDisabled = disabled;
    }

    private get _isDisabled(): boolean {
        return this.disabled || this._formDisabled;
    }

    override connectedCallback() {
        super.connectedCallback();
        this.addEventListener('mfp-radio-select', this._onRadioSelect as EventListener);
        this.addEventListener('keydown', this._onKey);
    }

    override disconnectedCallback() {
        super.disconnectedCallback();
        this.removeEventListener('mfp-radio-select', this._onRadioSelect as EventListener);
        this.removeEventListener('keydown', this._onKey);
    }

    override willUpdate() {
        // Before the first render, adopt the value of a radio that starts checked.
        if (!this.hasUpdated && !this.value) {
            const checked = this._radios().find((r) => r.checked);
            if (checked) this.value = checked.value;
        }
    }

    override firstUpdated() {
        this._defaultValue = this.value;
        this._sync();
    }

    override updated(changed: Map<string, unknown>) {
        if (
            changed.has('value') ||
            changed.has('disabled') ||
            changed.has('_formDisabled') ||
            changed.has('required')
        ) {
            this._sync();
        }
    }

    private _radios(): MfpRadio[] {
        return [...this.querySelectorAll<MfpRadio>('mfp-radio')];
    }

    private _enabled(): MfpRadio[] {
        return this._radios().filter((r) => !r.disabled);
    }

    /** The radio Tab lands on: the checked one, else the first enabled one. */
    private _tabStop(): MfpRadio | undefined {
        if (this._isDisabled) return undefined;
        const enabled = this._enabled();
        return enabled.find((r) => r.value === this.value) ?? enabled[0];
    }

    /**
     * Focuses the radio Tab would land on, so `el.focus()` and a form-field
     * label click reach the group. Does nothing while the group is disabled.
     */
    override focus(options?: FocusOptions) {
        this._tabStop()?.focus(options);
    }

    /** Push checked state, Tab stop, disabled and set position to every radio. */
    private _sync = () => {
        const radios = this._radios();
        const tabStop = this._tabStop();
        radios.forEach((radio, i) => {
            radio.checked = radio.value === this.value;
            radio.groupState = {
                tabStop: radio === tabStop,
                disabled: this._isDisabled,
                position: i + 1,
                size: radios.length,
            };
        });
        this._internals.setFormValue(this.value || null);
        if (this.required && !this.value) {
            this._internals.setValidity({ valueMissing: true }, 'Select an option.');
        } else {
            this._internals.setValidity({});
        }
    };

    private _select(radio: MfpRadio) {
        if (radio.value === this.value) return;
        this.value = radio.value;
        this.dispatchEvent(
            new CustomEvent('change', {
                bubbles: true,
                composed: true,
                detail: { value: this.value },
            }),
        );
    }

    private _onRadioSelect = (e: CustomEvent<{ value: string }>) => {
        e.stopPropagation();
        const radio = e.target as MfpRadio;
        this._select(radio);
    };

    private _onKey = (e: KeyboardEvent) => {
        const target = e.target as HTMLElement | null;
        if (!target || target.tagName !== 'MFP-RADIO' || this._isDisabled) return;
        const radios = this._enabled();
        const currentIndex = radios.indexOf(target as MfpRadio);
        if (currentIndex < 0) return;

        let next = currentIndex;
        switch (e.key) {
            case 'ArrowRight':
            case 'ArrowDown':
                next = (currentIndex + 1) % radios.length;
                break;
            case 'ArrowLeft':
            case 'ArrowUp':
                next = (currentIndex - 1 + radios.length) % radios.length;
                break;
            case 'Home':
                next = 0;
                break;
            case 'End':
                next = radios.length - 1;
                break;
            default:
                return;
        }
        e.preventDefault();
        const nextRadio = radios[next];
        if (nextRadio) {
            this._select(nextRadio);
            nextRadio.focus();
        }
    };

    override render() {
        return html`
            <div
                role="radiogroup"
                aria-labelledby=${this._labelId}
                aria-required=${this.required ? 'true' : 'false'}
                aria-disabled=${this._isDisabled ? 'true' : 'false'}
            >
                <span part="label" class="label" id=${this._labelId}>${this.label}</span>
                <div class="radios"><slot @slotchange=${this._sync}></slot></div>
            </div>
        `;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        'mfp-radio-group': MfpRadioGroup;
    }
}
