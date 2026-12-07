import { LitElement, css, nothing } from 'lit';
import type { PropertyValues } from 'lit';
import { customElement, property } from 'lit/decorators.js';

/**
 * Fired (bubbling) when a segment's value or label changes, so the parent
 * <mfp-progress> can redraw the widths and its accessible summary.
 */
export const SEGMENT_CHANGE_EVENT = 'mfp-progress-segment-change';

/**
 * One slice of a stacked <mfp-progress>. The element itself is the drawn bar:
 * the parent sets `share` and the segment sizes itself to that fraction of the
 * track. It renders no content, so it never announces anything on its own; the
 * parent's group label and legend carry the values.
 *
 * @fires {Event} mfp-progress-segment-change - Internal: tells the parent `<mfp-progress>` this segment's value or label changed, so it can redraw.
 *
 * @cssprop --mfp-progress-segment-color - The segment's fill color. Set by the `color` property.
 */
@customElement('mfp-progress-segment')
export class MfpProgressSegment extends LitElement {
    static override styles = css`
        :host {
            display: block;
            flex: none;
            width: 0;
            height: 100%;
            background: var(--mfp-progress-segment-color, var(--color-brand-primary, #2563eb));
        }

        /* Forced colors replace segment colors with the page color. Every
           segment takes the system highlight, with a gap between neighbors. */
        @media (forced-colors: active) {
            :host {
                box-sizing: border-box;
                background: Highlight;
                border-inline-end: 1px solid Canvas;
            }
        }
    `;

    @property({ type: Number }) value = 0;
    @property() label = '';
    /** Any CSS color, including a token such as `var(--color-dataviz-1)`. */
    @property() color = '';
    /** Fraction of the track (0-1) this segment fills. Set by the parent <mfp-progress>. */
    @property({ attribute: false }) share = 0;

    override updated(changed: PropertyValues<this>) {
        if (changed.has('color')) {
            if (this.color) this.style.setProperty('--mfp-progress-segment-color', this.color);
            else this.style.removeProperty('--mfp-progress-segment-color');
        }
        if (changed.has('share')) {
            this.style.width = `${this.share * 100}%`;
        }
        if (changed.has('value') || changed.has('label')) {
            // The analyzer can't resolve the constant's value, so this dispatch is
            // documented by the @fires tag on the class instead.
            /** @ignore */
            this.dispatchEvent(new Event(SEGMENT_CHANGE_EVENT, { bubbles: true }));
        }
    }

    override render() {
        return nothing;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        'mfp-progress-segment': MfpProgressSegment;
    }
}
