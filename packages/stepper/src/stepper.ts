import { LitElement, html, css, nothing } from 'lit';
import { customElement, property, queryAssignedElements, state } from 'lit/decorators.js';

export type StepperOrientation = 'horizontal' | 'vertical';
export type StepStatus = 'pending' | 'current' | 'completed' | 'error';

/** Words a screen reader hears after a step's label, by status. */
export interface StepStatusLabels {
    completed: string;
    current: string;
    error: string;
}

const DEFAULT_STATUS_LABELS: StepStatusLabels = {
    completed: 'completed',
    current: 'in progress',
    error: 'error',
};

/**
 * Below this much width per step, horizontal labels collide (a four-step
 * flow with "Preferences" overlapped at about 80px per step), so the steps
 * hide their labels and the stepper shows the current one underneath.
 */
const MIN_STEP_WIDTH_PX = 96;

/**
 * `<mfp-stepper>` — orchestrates a list of `<mfp-step>` children for
 * multi-step flows (onboarding, checkout, multi-page forms, lesson
 * progress).
 *
 *   <mfp-stepper current="1">
 *     <mfp-step label="Account"></mfp-step>
 *     <mfp-step label="Profile"></mfp-step>
 *     <mfp-step label="Preferences"></mfp-step>
 *     <mfp-step label="Done"></mfp-step>
 *   </mfp-stepper>
 *
 * Each step's status is derived from its index vs `current`:
 *   - index < current: completed (checkmark)
 *   - index === current: current (pulsing dot)
 *   - index > current: pending (step number)
 *   - any step with `error` attribute: error (X mark), overrides the above
 *
 * If `clickable` is set, clicking any step fires a `step-click` event with
 * `detail.index` — the consumer decides whether to honor it (some flows
 * allow free navigation; onboarding usually doesn't).
 *
 * **Narrow screens**: when a horizontal stepper has less than 96px per step,
 * the step labels are hidden visually (screen readers still read them) and
 * the current step's label shows below the row.
 *
 * @fires {CustomEvent<{ index: number }>} step-click - Fired when a step is activated in a `clickable` stepper. `detail.index` is the step's zero-based index.
 *
 * @slot - `<mfp-step>` elements.
 * @csspart caption - The current step's label, shown below the row on narrow screens.
 */
@customElement('mfp-stepper')
export class MfpStepper extends LitElement {
    static override styles = css`
        :host {
            display: block;
            font-family: var(--font-family-sans, system-ui, -apple-system, sans-serif);
            color: var(--color-text-default, #111827);
        }

        .list {
            display: flex;
            gap: 0;
            list-style: none;
            margin: 0;
            padding: 0;
        }

        :host(:not([orientation])) .list,
        :host([orientation='horizontal']) .list {
            flex-direction: row;
            align-items: flex-start;
        }
        :host([orientation='vertical']) .list {
            flex-direction: column;
            align-items: stretch;
        }

        .caption {
            margin: var(--space-stack-sm, 8px) 0 0;
            text-align: center;
            font-size: var(--text-label, 14px);
            font-weight: var(--font-weight-medium, 500);
            line-height: var(--font-line-height-tight, 1.2);
        }
    `;

    @property({ type: Number }) current = 0;
    @property({ reflect: true }) orientation: StepperOrientation = 'horizontal';
    @property({ type: Boolean }) clickable = false;

    /** Read after a completed step's label. Translate it for non-English pages. */
    @property({ attribute: 'completed-label' }) completedLabel = DEFAULT_STATUS_LABELS.completed;
    /** Read after the current step's label. */
    @property({ attribute: 'current-label' }) currentLabel = DEFAULT_STATUS_LABELS.current;
    /** Read after a failed step's label. */
    @property({ attribute: 'error-label' }) errorLabel = DEFAULT_STATUS_LABELS.error;

    @queryAssignedElements({ selector: 'mfp-step' })
    private _steps!: MfpStep[];

    /** Whether horizontal labels are hidden because each step is too narrow. */
    @state() private _compact = false;

    private _ro?: ResizeObserver;

    override connectedCallback() {
        super.connectedCallback();
        this._ro = new ResizeObserver(() => this._measure());
        this._ro.observe(this);
    }

    override disconnectedCallback() {
        super.disconnectedCallback();
        this._ro?.disconnect();
        this._ro = undefined;
    }

    private _isNarrow(): boolean {
        const count = this._steps?.length ?? 0;
        return (
            this.orientation === 'horizontal' &&
            count > 0 &&
            this.clientWidth / count < MIN_STEP_WIDTH_PX
        );
    }

    /** ResizeObserver callback; runs outside an update, so it may start one. */
    private _measure() {
        const compact = this._isNarrow();
        if (compact === this._compact) return;
        this._compact = compact;
        this._sync();
    }

    override willUpdate(changed: Map<string, unknown>) {
        // Re-measure before rendering, so an orientation change renders in one
        // update. Setting state from updated() would schedule a second update.
        // The first measurement comes from the ResizeObserver, which fires
        // once the stepper has a size and its slotted steps.
        if (this.hasUpdated && changed.has('orientation')) this._compact = this._isNarrow();
    }

    override firstUpdated() {
        this._sync();
    }

    override updated(changed: Map<string, unknown>) {
        const syncedProps = [
            'current',
            'orientation',
            'clickable',
            'completedLabel',
            'currentLabel',
            'errorLabel',
        ];
        if (syncedProps.some((prop) => changed.has(prop))) {
            this._sync();
        }
    }

    private _sync() {
        const total = this._steps.length;
        this._steps.forEach((step, i) => {
            step.index = i;
            step.total = total;
            step.orientation = this.orientation;
            step.clickable = this.clickable;
            step.statusLabels = {
                completed: this.completedLabel,
                current: this.currentLabel,
                error: this.errorLabel,
            };
            step.toggleAttribute('data-compact', this._compact);
            // Step's own error attribute wins; otherwise derive from current
            if (step.error) {
                step.status = 'error';
            } else if (i < this.current) {
                step.status = 'completed';
            } else if (i === this.current) {
                step.status = 'current';
            } else {
                step.status = 'pending';
            }
        });
    }

    private _onSlotChange = () => {
        this._sync();
        this._measure();
    };

    private _onStepErrorChange = () => this._sync();

    private _onStepClick = (e: Event) => {
        const detail = (e as CustomEvent).detail;
        if (!detail || typeof detail.index !== 'number') return;
        if (!this.clickable) return;
        this.dispatchEvent(
            new CustomEvent('step-click', {
                bubbles: true,
                composed: true,
                detail: { index: detail.index },
            }),
        );
    };

    override render() {
        return html`
            <ol
                class="list"
                role="list"
                @mfp-step-activate=${this._onStepClick}
                @mfp-step-error-change=${this._onStepErrorChange}
            >
                <slot @slotchange=${this._onSlotChange}></slot>
            </ol>
            ${this._compact ? this._renderCaption() : nothing}
        `;
    }

    /*
     * aria-hidden: each step still carries its own (visually hidden) label,
     * so a screen reader would otherwise hear the current label twice.
     */
    private _renderCaption() {
        const step = this._steps[this.current];
        if (!step) return nothing;
        const label = step.label || `Step ${this.current + 1}`;
        return html`<p class="caption" part="caption" aria-hidden="true">${label}</p>`;
    }
}

/**
 * `<mfp-step>` — a single step rendered inside `<mfp-stepper>`. Most of its
 * state (index, status, orientation, clickable) is set by the parent during
 * the stepper's sync pass; consumers only need to provide `label` and
 * optional `description` / `error`.
 *
 * @fires {CustomEvent<{ index: number }>} mfp-step-activate - Internal: tells the parent `<mfp-stepper>` this step was activated. Listen to `step-click` on the stepper instead.
 * @fires {Event} mfp-step-error-change - Internal: tells the parent `<mfp-stepper>` this step's `error` changed so it can re-derive statuses.
 *
 * @csspart circle - The step number or status icon.
 * @csspart label - The step label.
 * @csspart description - The step description.
 * @csspart connector - The line to the next step.
 */
@customElement('mfp-step')
export class MfpStep extends LitElement {
    static override styles = css`
        :host {
            display: flex;
            flex: 1 1 0;
            min-width: 0;
            font-family: var(--font-family-sans, system-ui, -apple-system, sans-serif);
        }

        /* Horizontal layout */
        :host(:not([orientation])),
        :host([orientation='horizontal']) {
            flex-direction: column;
            align-items: center;
            text-align: center;
            padding: 0 var(--size-spacing-2, 8px);
            position: relative;
        }
        /* A real box, not display: contents: a box-less row can't take focus,
           which left clickable horizontal steps unreachable by keyboard. */
        :host(:not([orientation])) .row,
        :host([orientation='horizontal']) .row {
            display: flex;
            flex-direction: column;
            align-items: center;
            min-width: 0;
        }
        :host(:not([orientation])) .connector,
        :host([orientation='horizontal']) .connector {
            position: absolute;
            top: 16px; /* center of the 32px circle */
            left: calc(50% + 20px);
            right: calc(-50% + 20px);
            height: 2px;
            background: var(--color-border-default, #e5e7eb);
        }

        /* Vertical layout */
        :host([orientation='vertical']) {
            flex-direction: row;
            align-items: flex-start;
            text-align: left;
            padding: 0 0 var(--space-stack-lg, 20px);
            position: relative;
        }
        :host([orientation='vertical']) .row {
            display: flex;
            align-items: flex-start;
            gap: var(--space-inline-md, 12px);
            width: 100%;
        }
        :host([orientation='vertical']) .connector {
            position: absolute;
            top: 32px;
            bottom: 0;
            left: 15px; /* center of the 32px circle */
            width: var(--size-border-width-medium, 2px);
            background: var(--color-border-default, #e5e7eb);
        }

        /* Hide connector on the last step */
        :host([data-last]) .connector {
            display: none;
        }

        /* Completed-state connector picks up the success color */
        :host([status='completed']) .connector {
            background: var(--color-status-success-solid, #16a34a);
        }

        .circle {
            width: var(--size-control-sm, 32px);
            height: var(--size-control-sm, 32px);
            flex: none;
            border-radius: var(--radius-pill, 50%);
            display: inline-flex;
            align-items: center;
            justify-content: center;
            background: var(--color-background-default, #ffffff);
            border: var(--size-border-width-medium, 2px) solid var(--color-border-default, #e5e7eb);
            color: var(--color-text-muted, #6b7280);
            font-size: var(--text-button, 14px);
            font-weight: var(--font-weight-semibold, 600);
            position: relative;
            transition:
                background var(--motion-duration-fast, 150ms) var(--motion-easing-standard, ease),
                border-color var(--motion-duration-fast, 150ms) var(--motion-easing-standard, ease),
                color var(--motion-duration-fast, 150ms) var(--motion-easing-standard, ease);
        }

        /*
         * Status colors map to meaning, not brand: green = success/done,
         * yellow = in-progress/warning-adjacent, red = error.
         */
        :host([status='completed']) .circle {
            background: var(--color-status-success-solid, #16a34a);
            border-color: var(--color-status-success-solid, #16a34a);
            color: var(--color-neutral-0, #ffffff);
        }

        :host([status='current']) .circle {
            background: var(--color-background-default, #ffffff);
            border-color: var(--color-status-warning-solid, #f59e0b);
            color: var(--color-status-warning-fg, #92400e);
        }

        :host([status='error']) .circle {
            background: var(--color-status-error-solid, #dc2626);
            border-color: var(--color-status-error-solid, #dc2626);
            color: var(--color-neutral-0, #ffffff);
        }

        /* Pulsing dot at the center of the current step (in-progress yellow) */
        :host([status='current']) .pulse {
            position: absolute;
            top: 50%;
            left: 50%;
            width: 8px;
            height: 8px;
            margin: -4px 0 0 -4px;
            border-radius: 50%;
            background: var(--color-status-warning-solid, #f59e0b);
            animation: mfp-step-pulse var(--motion-duration-slowest, 1000ms) ease-in-out infinite;
        }

        /* Forced colors replace the pulse fill with the page color, which
           leaves the current step an empty circle. */
        @media (forced-colors: active) {
            :host([status='current']) .circle {
                border-color: Highlight;
            }
            :host([status='current']) .pulse {
                background: Highlight;
            }
        }

        @keyframes mfp-step-pulse {
            0%,
            100% {
                opacity: 1;
                transform: scale(1);
            }
            50% {
                opacity: var(--opacity-disabled, 0.5);
                transform: scale(1.4);
            }
        }

        @media (prefers-reduced-motion: reduce) {
            .pulse {
                animation: none;
            }
            .circle {
                transition: none;
            }
        }

        /* Labels */
        .text {
            min-width: 0;
        }
        :host(:not([orientation])) .text,
        :host([orientation='horizontal']) .text {
            margin-top: var(--space-stack-sm, 8px);
            max-width: 140px;
        }
        :host([orientation='vertical']) .text {
            flex: 1 1 auto;
            padding-top: 4px;
        }
        /* Set by the stepper when each step is too narrow for its label. The
           text stays in the accessibility tree; the stepper shows a caption. */
        :host([data-compact]) .text {
            position: absolute;
            width: 1px;
            height: 1px;
            margin: -1px;
            overflow: hidden;
            clip: rect(0, 0, 0, 0);
            white-space: nowrap;
        }

        .label {
            font-size: var(--text-label, 14px);
            font-weight: var(--font-weight-medium, 500);
            line-height: var(--font-line-height-tight, 1.2);
            color: var(--color-text-muted, #6b7280);
        }
        :host([status='current']) .label,
        :host([status='completed']) .label,
        :host([status='error']) .label {
            color: var(--color-text-default, #111827);
        }

        .description {
            font-size: var(--text-caption, 12px);
            line-height: var(--font-line-height-normal, 1.5);
            color: var(--color-text-muted, #6b7280);
            margin-top: var(--space-stack-xs, 4px);
        }

        /* Read by screen readers, not shown */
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

        /* Interactive */
        :host([clickable]) .row {
            cursor: pointer;
        }
        /* The ring is drawn on the circle; without this the row also got the
           browser's own outline, so a focused step showed two rings. */
        :host([clickable]) .row:focus {
            outline: none;
        }
        :host([clickable]) .row:focus-visible .circle {
            outline: var(--focus-ring-width, 2px) var(--focus-ring-style, solid)
                var(--focus-ring-color, #2563eb);
            outline-offset: 4px;
        }
    `;

    @property() label = '';
    @property() description = '';
    @property({ type: Boolean }) error = false;

    // Set by the parent stepper during _sync()
    @property({ type: Number, reflect: true }) index = -1;
    @property({ type: Number }) total = 0;
    @property({ reflect: true }) status: StepStatus = 'pending';
    @property({ reflect: true }) orientation: StepperOrientation = 'horizontal';
    @property({ type: Boolean, reflect: true }) clickable = false;
    @property({ attribute: false }) statusLabels: StepStatusLabels = DEFAULT_STATUS_LABELS;

    override connectedCallback() {
        super.connectedCallback();
        // Each step is a child of the stepper's <ol role="list"> in the flat
        // tree, so the host itself is the list item.
        if (!this.hasAttribute('role')) this.setAttribute('role', 'listitem');
    }

    override willUpdate(changed: Map<string, unknown>) {
        // The parent derives status, so tell it when error changes after the
        // first render. The first value is picked up by the parent's own sync.
        if (changed.has('error') && changed.get('error') !== undefined) {
            this.dispatchEvent(new CustomEvent('mfp-step-error-change', { bubbles: true }));
        }

        // Mark the last step so the connector can be hidden via [data-last]
        if (changed.has('index') || changed.has('total')) {
            if (this.index === this.total - 1 && this.total > 0) {
                this.setAttribute('data-last', '');
            } else {
                this.removeAttribute('data-last');
            }
        }
    }

    private _onActivate = () => {
        if (!this.clickable) return;
        this.dispatchEvent(
            new CustomEvent('mfp-step-activate', {
                bubbles: true,
                composed: true,
                detail: { index: this.index },
            }),
        );
    };

    private _onKey = (e: KeyboardEvent) => {
        if (!this.clickable) return;
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            this._onActivate();
        }
    };

    private _statusText(): string {
        switch (this.status) {
            case 'completed':
                return this.statusLabels.completed;
            case 'current':
                return this.statusLabels.current;
            case 'error':
                return this.statusLabels.error;
            default:
                return '';
        }
    }

    private _ariaLabel(): string {
        const base = this.label || `Step ${this.index + 1}`;
        const status = this._statusText();
        return status ? `${base} — ${status}` : base;
    }

    override render() {
        const stepNumber = this.index + 1;

        const icon =
            this.status === 'completed'
                ? html`<svg viewBox="0 0 16 16" width="14" height="14" fill="none">
                      <path
                          d="M3 8l4 4 6-7"
                          stroke="currentColor"
                          stroke-width="2"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                      />
                  </svg>`
                : this.status === 'error'
                  ? html`<svg viewBox="0 0 16 16" width="14" height="14" fill="none">
                        <path
                            d="M4 4l8 8M12 4l-8 8"
                            stroke="currentColor"
                            stroke-width="2"
                            stroke-linecap="round"
                        />
                    </svg>`
                  : this.status === 'current'
                    ? html`<span class="pulse" aria-hidden="true"></span>`
                    : html`${stepNumber}`;

        const statusText = this._statusText();

        // A non-clickable row is a generic <div>, where aria-label is not
        // allowed and not announced, so the status is visually hidden text.
        // A clickable row is a button and keeps its aria-label as its name.
        return html`
            <div
                class="row"
                role=${this.clickable ? 'button' : nothing}
                tabindex=${this.clickable ? '0' : nothing}
                aria-current=${this.status === 'current' ? 'step' : nothing}
                aria-label=${this.clickable ? this._ariaLabel() : nothing}
                @click=${this.clickable ? this._onActivate : null}
                @keydown=${this.clickable ? this._onKey : null}
            >
                <span class="circle" part="circle" aria-hidden="true">${icon}</span>
                <div class="text">
                    <div class="label" part="label">
                        ${this.label || `Step ${stepNumber}`}${statusText
                            ? html`<span class="visually-hidden">, ${statusText}</span>`
                            : nothing}
                    </div>
                    ${this.description
                        ? html`<div class="description" part="description">
                              ${this.description}
                          </div>`
                        : nothing}
                </div>
            </div>
            <span class="connector" part="connector" aria-hidden="true"></span>
        `;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        'mfp-stepper': MfpStepper;
        'mfp-step': MfpStep;
    }
}
