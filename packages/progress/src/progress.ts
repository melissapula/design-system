import { LitElement, html, css, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { SEGMENT_CHANGE_EVENT } from './progress-segment.js';
import type { MfpProgressSegment } from './progress-segment.js';

export type ProgressVariant = 'brand' | 'success' | 'warning' | 'error' | 'info';
export type ProgressSize = 'sm' | 'md';

const DEFAULT_MAX = 100;

/** A finite number in [min, max]; anything non-numeric counts as `min`. */
function clamp(n: number, min: number, max: number): number {
    if (!Number.isFinite(n)) return min;
    return Math.min(Math.max(n, min), max);
}

/** A segment's value, with negatives clamped to 0. */
function segmentValue(segment: MfpProgressSegment): number {
    return clamp(segment.value, 0, Infinity);
}

/**
 * A progress bar. With no children it renders a native <progress>. With
 * <mfp-progress-segment> children it draws them side by side in one track
 * (a stacked bar) inside a labelled group, since no native element covers that.
 *
 * @slot - `<mfp-progress-segment>` elements, for a stacked bar.
 * @slot legend - A legend for a stacked bar.
 * @csspart progress - The native `<progress>` used for a single value.
 * @csspart track - The track holding the segments of a stacked bar.
 * @csspart value - The value text.
 */
@customElement('mfp-progress')
export class MfpProgress extends LitElement {
    static override styles = css`
        :host {
            --_fill: var(--color-brand-primary, #2563eb);
            --_track: var(--color-background-muted, #f3f4f6);
            --_height: 12px;
            display: block;
            font-family: var(--font-family-sans, system-ui, -apple-system, sans-serif);
        }

        :host([size='sm']) {
            --_height: 8px;
        }

        :host([variant='success']) {
            --_fill: var(--color-status-success-solid, #16a34a);
        }
        :host([variant='warning']) {
            --_fill: var(--color-status-warning-solid, #d97706);
        }
        :host([variant='error']) {
            --_fill: var(--color-status-error-solid, #dc2626);
        }
        :host([variant='info']) {
            --_fill: var(--color-status-info-solid, #3b82f6);
        }

        .row {
            display: flex;
            align-items: center;
            gap: var(--space-inline-sm, 8px);
        }

        progress,
        .track {
            flex: 1;
            min-width: 0;
            height: var(--_height);
            border: 0;
            border-radius: var(--radius-pill, 9999px);
            background: var(--_track);
            overflow: hidden;
        }

        progress {
            appearance: none;
            -webkit-appearance: none;
            display: block;
            color: var(--_fill);
        }
        progress::-webkit-progress-bar {
            background: var(--_track);
        }
        progress::-webkit-progress-value {
            background: var(--_fill);
        }
        progress::-moz-progress-bar {
            background: var(--_fill);
        }

        .track {
            display: flex;
        }

        .value {
            flex: none;
            font-size: var(--text-caption, 12px);
            font-variant-numeric: tabular-nums;
            color: var(--color-text-muted, #6b7280);
            white-space: nowrap;
        }

        ::slotted([slot='legend']) {
            display: block;
            margin-top: var(--space-stack-xs, 4px);
        }

        /* Forced colors replace backgrounds with the page color, so the track
           and fill vanish. An outline marks the track and a system color the fill. */
        @media (forced-colors: active) {
            progress,
            .track {
                outline: 1px solid CanvasText;
            }
            /* Separate rules: a browser drops a whole selector list that
               contains another engine's pseudo-element. */
            progress::-webkit-progress-value {
                background: Highlight;
            }
            progress::-moz-progress-bar {
                background: Highlight;
            }
        }

        @media (prefers-reduced-motion: no-preference) {
            progress::-webkit-progress-value,
            ::slotted(mfp-progress-segment) {
                transition: width var(--motion-duration-normal, 200ms)
                    var(--motion-easing-standard, ease);
            }
        }
    `;

    @property({ type: Number }) value = 0;
    @property({ type: Number }) max = DEFAULT_MAX;
    /** Accessible name: the native <progress>'s aria-label, or the stacked group's summary. */
    @property() label = '';
    @property({ reflect: true }) variant: ProgressVariant = 'brand';
    @property({ reflect: true }) size: ProgressSize = 'md';
    @property({ type: Boolean, reflect: true, attribute: 'show-value' }) showValue = false;

    @state() private segments: MfpProgressSegment[] = [];

    constructor() {
        super();
        this.addEventListener(SEGMENT_CHANGE_EVENT, (e) => {
            e.stopPropagation();
            this.requestUpdate();
        });
    }

    override connectedCallback() {
        super.connectedCallback();
        this.segments = this.directSegments();
    }

    override updated() {
        const values = this.segmentValues();
        const total = values.reduce((sum, v) => sum + v, 0);
        // Over max, scale every segment down so the whole bar fits the track.
        const denominator = Math.max(total, this.effectiveMax);
        for (const segment of this.segments) {
            segment.share = segmentValue(segment) / denominator;
        }
    }

    override render() {
        return this.segments.length > 0 ? this.renderStacked() : this.renderSingle();
    }

    private renderSingle() {
        const max = this.effectiveMax;
        const value = clamp(this.value, 0, max);
        return html`
            <div class="row">
                <progress
                    part="progress"
                    aria-label=${this.label}
                    value=${value}
                    max=${max}
                ></progress>
                ${this.renderValueText(value, max)}
            </div>
            <slot hidden @slotchange=${this.onSlotChange}></slot>
        `;
    }

    private renderStacked() {
        const max = this.effectiveMax;
        const values = this.segmentValues();
        const total = values.reduce((sum, v) => sum + v, 0);
        return html`
            <div role="group" aria-label=${this.summary(max)}>
                <div class="row">
                    <div class="track" part="track">
                        <slot @slotchange=${this.onSlotChange}></slot>
                    </div>
                    ${this.renderValueText(Math.min(total, max), max)}
                </div>
                <slot name="legend"></slot>
            </div>
        `;
    }

    private renderValueText(value: number, max: number) {
        if (!this.showValue) return nothing;
        return html`<span class="value" part="value">${value} / ${max}</span>`;
    }

    /** "Guild quest: Ana 300, Ben 150 of 1000". */
    private summary(max: number): string {
        const parts = this.segments.map((segment) => {
            const value = segmentValue(segment);
            return segment.label ? `${segment.label} ${value}` : String(value);
        });
        const body = `${parts.join(', ')} of ${max}`;
        return this.label ? `${this.label}: ${body}` : body;
    }

    private onSlotChange() {
        this.segments = this.directSegments();
    }

    private directSegments(): MfpProgressSegment[] {
        // By tag name, not instanceof: in connectedCallback the children aren't upgraded yet.
        return Array.from(this.children).filter(
            (child): child is MfpProgressSegment => child.localName === 'mfp-progress-segment',
        );
    }

    private segmentValues(): number[] {
        return this.segments.map(segmentValue);
    }

    private get effectiveMax(): number {
        return Number.isFinite(this.max) && this.max > 0 ? this.max : DEFAULT_MAX;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        'mfp-progress': MfpProgress;
    }
}
