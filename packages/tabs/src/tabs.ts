import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';

let tabsIdCounter = 0;

/**
 * `<mfp-tabs>` — orchestrates a list of `<mfp-tab>` triggers and matching
 * `<mfp-tab-panel>` panels. Usage:
 *
 *   <mfp-tabs>
 *     <mfp-tab slot="tab" value="overview">Overview</mfp-tab>
 *     <mfp-tab slot="tab" value="details">Details</mfp-tab>
 *
 *     <mfp-tab-panel value="overview">...</mfp-tab-panel>
 *     <mfp-tab-panel value="details">...</mfp-tab-panel>
 *   </mfp-tabs>
 *
 * Each tab's `value` is matched against each panel's `value` to decide
 * which panel is visible. The first enabled tab is selected by default
 * unless `value` is set on the wrapper. If `value` stops matching any tab
 * (for example the selected tab is removed), the first enabled tab is
 * selected instead, without a `change` event. Tabs and panels added or
 * removed later get their roles and ids re-applied.
 *
 * Keyboard: arrow keys move between tabs (with wrap), Home/End jump to
 * first/last, Enter/Space activate. Selection follows focus. Disabled tabs
 * are skipped.
 *
 * @fires {CustomEvent<{ value: string }>} change - Fired when the user selects a tab by click or keyboard. `detail.value` is the selected tab's value. Not fired when `value` is set from code.
 *
 * @slot tab - `<mfp-tab>` elements.
 * @slot - `<mfp-tab-panel>` elements.
 */
@customElement('mfp-tabs')
export class MfpTabs extends LitElement {
    static override styles = css`
        :host {
            display: block;
            font-family: var(--font-family-sans, system-ui, -apple-system, sans-serif);
        }

        .tablist {
            display: flex;
            gap: var(--space-inline-xs, 4px);
            border-bottom: var(--size-border-width-thin, 1px) solid
                var(--color-border-default, #e5e7eb);
            padding-bottom: 0;
        }

        ::slotted([slot='tab']) {
            display: block;
        }
    `;

    @property() value = '';

    // Read from light-DOM children rather than the slots so the default tab
    // can be chosen in willUpdate, before the first render creates the slots.
    // A direct child is assigned to a slot by its slot attribute, so this
    // matches what the slots hold.
    private get _tabs(): MfpTab[] {
        return [...this.children].filter(
            (el): el is MfpTab => el.localName === 'mfp-tab' && el.slot === 'tab',
        );
    }

    private get _panels(): MfpTabPanel[] {
        return [...this.children].filter(
            (el): el is MfpTabPanel => el.localName === 'mfp-tab-panel' && el.slot === '',
        );
    }

    private _id = `mfp-tabs-${++tabsIdCounter}`;

    override connectedCallback() {
        super.connectedCallback();
        this.addEventListener('mfp-tab-select', this._onTabSelect as EventListener);
        this.addEventListener('keydown', this._onKey);
    }

    override disconnectedCallback() {
        super.disconnectedCallback();
        this.removeEventListener('mfp-tab-select', this._onTabSelect as EventListener);
        this.removeEventListener('keydown', this._onKey);
    }

    override willUpdate() {
        // Choose the default here rather than in firstUpdated: setting a
        // property after an update has finished schedules a second update.
        const tabs = this._tabs;
        const first = tabs[0];
        if (!first) return;
        if (tabs.some((t) => t.value === this.value)) return;
        this.value = (tabs.find((t) => !t.disabled) ?? first).value;
    }

    override updated() {
        this._sync();
    }

    /** Tabs or panels were added or removed: pick a default if needed and re-apply roles and ids. */
    private _onSlotChange = () => {
        this.requestUpdate();
    };

    private _sync() {
        const groupId = this._id;
        this._tabs.forEach((t, i) => {
            const selected = t.value === this.value;
            t.selected = selected;
            t.setAttribute('role', 'tab');
            t.setAttribute('aria-selected', selected ? 'true' : 'false');
            t.setAttribute('tabindex', selected ? '0' : '-1');
            t.id = `${groupId}-tab-${i}`;
            const panel = this._panels.find((p) => p.value === t.value);
            if (panel) {
                panel.id = `${groupId}-panel-${i}`;
                t.setAttribute('aria-controls', panel.id);
                panel.setAttribute('role', 'tabpanel');
                panel.setAttribute('aria-labelledby', t.id);
            }
        });
        this._panels.forEach((p) => {
            p.hidden = p.value !== this.value;
        });
    }

    private _onTabSelect = (e: CustomEvent<{ value: string }>) => {
        this.value = e.detail.value;
        this.dispatchEvent(
            new CustomEvent('change', {
                bubbles: true,
                composed: true,
                detail: { value: this.value },
            }),
        );
    };

    private _onKey = (e: KeyboardEvent) => {
        const target = e.target as HTMLElement | null;
        if (!target || target.tagName !== 'MFP-TAB') return;
        const tabs = this._tabs;
        const currentIndex = tabs.indexOf(target as MfpTab);
        if (currentIndex < 0) return;

        const count = tabs.length;
        // Walk in one direction from a starting index, skipping disabled tabs.
        const findEnabled = (start: number, step: 1 | -1): MfpTab | undefined => {
            for (let i = 0; i < count; i++) {
                const tab = tabs[(((start + step * i) % count) + count) % count];
                if (tab && !tab.disabled) return tab;
            }
            return undefined;
        };

        let nextTab: MfpTab | undefined;
        switch (e.key) {
            case 'ArrowRight':
            case 'ArrowDown':
                nextTab = findEnabled(currentIndex + 1, 1);
                break;
            case 'ArrowLeft':
            case 'ArrowUp':
                nextTab = findEnabled(currentIndex - 1, -1);
                break;
            case 'Home':
                nextTab = findEnabled(0, 1);
                break;
            case 'End':
                nextTab = findEnabled(count - 1, -1);
                break;
            default:
                return;
        }
        e.preventDefault();
        if (!nextTab) return;
        nextTab.focus();
        if (nextTab.value === this.value) return;
        this.value = nextTab.value;
        this.dispatchEvent(
            new CustomEvent('change', {
                bubbles: true,
                composed: true,
                detail: { value: this.value },
            }),
        );
    };

    override render() {
        return html`
            <div class="tablist" role="tablist">
                <slot name="tab" @slotchange=${this._onSlotChange}></slot>
            </div>
            <div class="panels"><slot @slotchange=${this._onSlotChange}></slot></div>
        `;
    }
}

/**
 * @fires {CustomEvent<{ value: string }>} mfp-tab-select - Internal: tells the parent `<mfp-tabs>` this tab was activated. Listen to `change` on `<mfp-tabs>` instead.
 *
 * @slot - The tab label.
 */
@customElement('mfp-tab')
export class MfpTab extends LitElement {
    static override styles = css`
        :host {
            display: inline-block;
            font-family: var(--font-family-sans, system-ui, -apple-system, sans-serif);
            font-size: var(--text-button, 14px);
            font-weight: var(--font-weight-medium, 500);
            color: var(--color-text-muted, #6b7280);
            cursor: pointer;
            padding: var(--space-component-sm, 8px) var(--space-component-lg, 16px);
            border-bottom: var(--size-border-width-medium, 2px) solid transparent;
            margin-bottom: -1px;
            transition:
                color var(--motion-duration-fast, 150ms) var(--motion-easing-standard, ease),
                border-color var(--motion-duration-fast, 150ms) var(--motion-easing-standard, ease);
            user-select: none;
        }

        :host(:hover:not([disabled])) {
            color: var(--color-text-default, #111827);
        }

        /* text-brand, not brand-primary: dark.css lightens it so the selected
           tab stays readable on a dark page (navy measured 1.2:1). */
        :host([selected]) {
            color: var(--color-text-brand, var(--color-brand-primary, #2563eb));
            border-bottom-color: var(--color-text-brand, var(--color-brand-primary, #2563eb));
        }

        :host([disabled]) {
            opacity: var(--opacity-disabled, 0.5);
            cursor: not-allowed;
        }

        :host(:focus-visible) {
            outline: var(--focus-ring-width, 2px) var(--focus-ring-style, solid)
                var(--focus-ring-color, #2563eb);
            outline-offset: var(--focus-ring-offset, 2px);
            border-radius: var(--size-radius-sm, 4px);
        }

        /* Forced colors make the transparent underline on every tab opaque,
           so the selected tab no longer stands out. Unselected tabs match the
           tab list's baseline; the selected tab takes the system highlight. */
        @media (forced-colors: active) {
            :host {
                border-bottom-color: CanvasText;
            }
            :host([selected]) {
                border-bottom-color: Highlight;
            }
        }
    `;

    @property() value = '';
    @property({ type: Boolean, reflect: true }) selected = false;
    @property({ type: Boolean, reflect: true }) disabled = false;

    override connectedCallback() {
        super.connectedCallback();
        this.addEventListener('click', this._onActivate);
        this.addEventListener('keydown', this._onKey);
    }

    override disconnectedCallback() {
        super.disconnectedCallback();
        this.removeEventListener('click', this._onActivate);
        this.removeEventListener('keydown', this._onKey);
    }

    override willUpdate(changed: Map<string, unknown>) {
        if (changed.has('disabled')) {
            if (this.disabled) this.setAttribute('aria-disabled', 'true');
            else this.removeAttribute('aria-disabled');
        }
    }

    private _onActivate = () => {
        if (this.disabled) return;
        this.dispatchEvent(
            new CustomEvent('mfp-tab-select', {
                bubbles: true,
                composed: true,
                detail: { value: this.value },
            }),
        );
    };

    private _onKey = (e: KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            this._onActivate();
        }
    };

    override render() {
        return html`<slot></slot>`;
    }
}

/**
 * @slot - The panel content.
 */
@customElement('mfp-tab-panel')
export class MfpTabPanel extends LitElement {
    static override styles = css`
        :host {
            display: block;
            padding: var(--space-stack-md, 16px) 0;
            font-family: var(--font-family-sans, system-ui, -apple-system, sans-serif);
            color: var(--color-text-default, #111827);
        }
        :host([hidden]) {
            display: none;
        }
    `;

    @property() value = '';

    override render() {
        return html`<slot></slot>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        'mfp-tabs': MfpTabs;
        'mfp-tab': MfpTab;
        'mfp-tab-panel': MfpTabPanel;
    }
}
