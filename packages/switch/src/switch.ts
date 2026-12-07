import { LitElement, html, css } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';

let switchIdCounter = 0;

/**
 * @fires {CustomEvent<{ checked: boolean }>} change - Fired when the user toggles the switch. `detail.checked` is the new state.
 *
 * @slot - The switch label.
 * @csspart track - The switch track.
 * @csspart thumb - The sliding thumb.
 * @csspart label - The label wrapper.
 */
@customElement('mfp-switch')
export class MfpSwitch extends LitElement {
    /**
     * Sends focus to the inner <input>, so `el.focus()`, autofocus and the
     * browser's form validation reach it instead of doing nothing.
     */
    static override shadowRootOptions: ShadowRootInit = {
        ...LitElement.shadowRootOptions,
        delegatesFocus: true,
    };

    static formAssociated = true;

    static override styles = css`
        :host {
            display: inline-flex;
            align-items: center;
            gap: var(--space-inline-md, 12px);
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

        .track {
            position: relative;
            width: 36px;
            height: 20px;
            flex: none;
            background: var(--color-border-strong, #9ca3af);
            border-radius: 999px;
            transition: background var(--motion-duration-fast, 150ms)
                var(--motion-easing-standard, ease);
        }

        .thumb {
            position: absolute;
            top: 2px;
            left: 2px;
            width: 16px;
            height: 16px;
            background: var(--color-brand-primary-fg, #ffffff);
            border-radius: 50%;
            box-shadow: var(--elevation-raised, 0 2px 8px rgba(0, 0, 0, 0.08));
            transition: transform var(--motion-duration-fast, 150ms)
                var(--motion-easing-standard, ease);
        }

        :host([checked]) .track {
            background: var(--color-brand-primary, #2563eb);
        }
        :host([checked]) .thumb {
            transform: translateX(16px);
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

        input:focus-visible + .track {
            outline: var(--focus-ring-width, 2px) var(--focus-ring-style, solid)
                var(--focus-ring-color, #2563eb);
            outline-offset: var(--focus-ring-offset, 2px);
        }

        /* Forced colors replace backgrounds with the page color, so the track
           and thumb, drawn only with backgrounds, vanish. A border outlines the
           track and system colors fill the thumb and the checked track. */
        @media (forced-colors: active) {
            .track {
                box-sizing: border-box;
                border: 1px solid CanvasText;
            }
            .thumb {
                top: 1px;
                left: 1px;
                background: CanvasText;
            }
            :host([checked]) .track {
                background: Highlight;
                border-color: Highlight;
            }
            :host([checked]) .thumb {
                background: HighlightText;
            }
        }

        @media (prefers-reduced-motion: reduce) {
            .track,
            .thumb {
                transition: none;
            }
        }
    `;

    @property({ type: Boolean, reflect: true })
    checked = false;

    @property({ type: Boolean, reflect: true })
    disabled = false;

    @property({ type: Boolean, reflect: true })
    required = false;

    @property()
    name = '';

    @property()
    value = 'on';

    @property()
    label = '';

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

    reportValidity(): boolean {
        return this._internals.reportValidity();
    }

    private _id = `mfp-switch-${++switchIdCounter}`;

    /** `checked` at first connect, restored by a form reset. */
    private _defaultChecked = false;
    private _hasDefault = false;

    /** True while an ancestor `<fieldset disabled>` or the form disables the host. */
    @state() private _formDisabled = false;

    private get _isDisabled(): boolean {
        return this.disabled || this._formDisabled;
    }

    /** @internal Called by the browser when the owning form resets. */
    formResetCallback() {
        this.checked = this._defaultChecked;
    }

    /** @internal Called by the browser when a fieldset or the form disables the host. */
    formDisabledCallback(disabled: boolean) {
        this._formDisabled = disabled;
    }

    private _syncFormValue() {
        this._internals.setFormValue(this.checked ? this.value : null);
        if (this.required && !this.checked) {
            this._internals.setValidity({ valueMissing: true }, 'This switch must be on.');
        } else {
            this._internals.setValidity({});
        }
    }

    override willUpdate(changed: Map<string, unknown>) {
        if (changed.has('checked') || changed.has('required') || changed.has('value')) {
            this._syncFormValue();
        }
    }

    override connectedCallback() {
        super.connectedCallback();
        if (!this._hasDefault) {
            this._defaultChecked = this.checked;
            this._hasDefault = true;
        }
        this._syncFormValue();
    }

    private _onChange = (e: Event) => {
        const input = e.target as HTMLInputElement;
        this.checked = input.checked;
        this.dispatchEvent(
            new CustomEvent('change', {
                bubbles: true,
                composed: true,
                detail: { checked: this.checked },
            }),
        );
    };

    override render() {
        return html`
            <label class="wrapper">
                <input
                    id=${this._id}
                    type="checkbox"
                    role="switch"
                    .checked=${this.checked}
                    ?disabled=${this._isDisabled}
                    ?required=${this.required}
                    aria-checked=${this.checked ? 'true' : 'false'}
                    @change=${this._onChange}
                />
                <span part="track" class="track" aria-hidden="true">
                    <span part="thumb" class="thumb"></span>
                </span>
                <span part="label">${this.label ? this.label : html`<slot></slot>`}</span>
            </label>
        `;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        'mfp-switch': MfpSwitch;
    }
}
