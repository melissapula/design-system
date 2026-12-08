import { LitElement, html, css } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';

export type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right';

let tooltipIdCounter = 0;

/**
 * How long the bubble stays after the pointer leaves, so the pointer can
 * cross the gap between trigger and bubble without the bubble vanishing.
 */
const HIDE_DELAY_MS = 150;

/** Space kept between a top or bottom bubble and the edge of the viewport. */
const VIEWPORT_MARGIN_PX = 8;

/** Hides an element visually while keeping it in the accessibility tree. */
const VISUALLY_HIDDEN: Partial<CSSStyleDeclaration> = {
    position: 'absolute',
    width: '1px',
    height: '1px',
    padding: '0',
    margin: '-1px',
    overflow: 'hidden',
    clip: 'rect(0, 0, 0, 0)',
    whiteSpace: 'nowrap',
    border: '0',
};

/**
 * `<mfp-tooltip>` — a tooltip anchored to its slotted child. Wrap any element:
 *
 *   <mfp-tooltip content="Save your changes" placement="top">
 *     <button>Save</button>
 *   </mfp-tooltip>
 *
 * Shows on hover and on keyboard focus. Hides on blur, shortly after the
 * pointer leaves, or on Escape. The pointer can move onto the bubble without
 * hiding it, so its text can be selected or magnified (WCAG 1.4.13). While
 * the bubble is visible, Escape anywhere in the document hides it. That
 * Escape press is consumed, so a dialog the tooltip sits in stays open; the
 * next Escape reaches the dialog.
 * Sets `aria-describedby` on the first slotted child so screen readers
 * announce the tooltip text when the anchor is focused. The text it points at
 * is a visually hidden element the tooltip inserts right after that child.
 *
 * Positioning is CSS-only relative to the anchor (the host). A top or bottom
 * bubble slides sideways to stay 8px inside the viewport and is never wider
 * than the viewport; it does not flip to the other side.
 *
 * @slot - The trigger element the tooltip describes.
 * @csspart bubble - The tooltip bubble.
 */
@customElement('mfp-tooltip')
export class MfpTooltip extends LitElement {
    static override styles = css`
        :host {
            position: relative;
            display: inline-block;
            font-family: var(--font-family-sans, system-ui, -apple-system, sans-serif);
        }

        .bubble {
            position: absolute;
            z-index: var(--z-tooltip, 700);
            /* text-default fallback: tokens 0.9.x has no background-inverse, and
               its dark theme flips text-inverse, so the surface must flip too. */
            background: var(--color-background-inverse, var(--color-text-default, #111827));
            color: var(--color-text-inverse, #ffffff);
            font-size: var(--text-caption, 12px);
            line-height: var(--font-line-height-tight, 1.2);
            padding: var(--space-component-sm, 8px) var(--space-component-md, 12px);
            border-radius: var(--size-radius-sm, 4px);
            /* max-width comes from the maxWidth property, applied as an
               inline style in render(). The 240px default lives there.
               Without max-content an absolutely positioned bubble
               shrink-wraps to what its offset leaves of the trigger-sized
               host (half the trigger's width for top and bottom), so wide
               max-widths never took effect. border-box makes max-width and
               min-width the bubble's outer size, padding included, so the
               viewport clamp in render() holds too. */
            width: max-content;
            box-sizing: border-box;
            white-space: normal;
            opacity: 0;
            pointer-events: none;
            transition: opacity var(--motion-duration-fast, 150ms)
                var(--motion-easing-standard, ease);
            box-shadow: var(--elevation-overlay, 0 4px 12px rgba(0, 0, 0, 0.1));
        }

        .bubble[data-visible='true'] {
            opacity: var(--opacity-full, 1);
            /* Hoverable while visible; the gap is covered by the hide delay. */
            pointer-events: auto;
        }

        /* --_nudge is set on show to keep the bubble inside the viewport. */
        :host(:not([placement])) .bubble,
        :host([placement='top']) .bubble {
            bottom: calc(100% + var(--space-inline-sm, 8px));
            left: 50%;
            transform: translateX(calc(-50% + var(--_nudge, 0px)));
        }
        :host([placement='bottom']) .bubble {
            top: calc(100% + var(--space-inline-sm, 8px));
            left: 50%;
            transform: translateX(calc(-50% + var(--_nudge, 0px)));
        }
        :host([placement='left']) .bubble {
            right: calc(100% + var(--space-inline-sm, 8px));
            top: 50%;
            transform: translateY(-50%);
        }
        :host([placement='right']) .bubble {
            left: calc(100% + var(--space-inline-sm, 8px));
            top: 50%;
            transform: translateY(-50%);
        }

        @media (prefers-reduced-motion: reduce) {
            .bubble {
                transition: none;
            }
        }
    `;

    @property() content = '';
    @property({ reflect: true }) placement: TooltipPlacement = 'top';

    /**
     * Max width of the tooltip bubble. Accepts a number (becomes px) or a
     * string with any CSS length unit (rem, em, %, ch, etc.). Default 240px.
     */
    @property({ attribute: 'max-width' }) maxWidth: string | number = '240px';

    /**
     * Min width of the tooltip bubble. Prevents short labels (e.g. "Save")
     * from rendering as a tiny pill. Accepts number (px) or any CSS length.
     * Default 80px; pass 0 to remove the constraint.
     */
    @property({ attribute: 'min-width' }) minWidth: string | number = '80px';

    @state() private _visible = false;
    private _id = `mfp-tooltip-${++tooltipIdCounter}`;

    private _hideTimer: ReturnType<typeof setTimeout> | undefined;

    private _cancelHide() {
        clearTimeout(this._hideTimer);
        this._hideTimer = undefined;
    }

    private _show = () => {
        this._cancelHide();
        this._visible = true;
        // Capture phase on the document: runs before handlers inside the
        // page, and whatever has focus, so a hover-opened tooltip can be
        // dismissed without moving focus.
        document.addEventListener('keydown', this._onDocumentKeyDown, true);
    };

    private _hide = () => {
        this._cancelHide();
        this._visible = false;
        document.removeEventListener('keydown', this._onDocumentKeyDown, true);
    };

    private _scheduleHide = () => {
        this._cancelHide();
        this._hideTimer = setTimeout(this._hide, HIDE_DELAY_MS);
    };

    private _onDocumentKeyDown = (e: KeyboardEvent) => {
        if (e.key !== 'Escape' || !this._visible) return;
        // Consume this press: preventDefault stops the browser turning it
        // into a dialog close request, stopPropagation keeps it from other
        // Escape handlers. The tooltip is dismissed, the dialog is not.
        e.preventDefault();
        e.stopPropagation();
        this._hide();
    };

    override connectedCallback() {
        super.connectedCallback();
        this.addEventListener('mouseenter', this._show);
        this.addEventListener('mouseleave', this._scheduleHide);
        this.addEventListener('focusin', this._show);
        this.addEventListener('focusout', this._hide);
        // Reattached after a disconnect: the slot keeps its assignment, so no
        // slotchange fires to rebuild the description.
        const slot = this.hasUpdated ? this.renderRoot.querySelector('slot') : null;
        if (slot) this._attachDescription(slot);
    }

    override disconnectedCallback() {
        super.disconnectedCallback();
        this.removeEventListener('mouseenter', this._show);
        this.removeEventListener('mouseleave', this._scheduleHide);
        this.removeEventListener('focusin', this._show);
        this.removeEventListener('focusout', this._hide);
        // Clears the hide timer and the document keydown listener.
        this._hide();
        this._detachDescription();
    }

    /*
     * `aria-describedby` can only point at an element in the same tree, so it
     * can't reach the bubble inside the shadow root. The text a screen reader
     * announces lives instead in a visually hidden light-DOM element placed
     * right after the trigger; the visible bubble is aria-hidden.
     */
    private _trigger: HTMLElement | null = null;
    private _description: HTMLSpanElement | null = null;

    private _onSlotChange = (e: Event) => {
        this._attachDescription(e.target as HTMLSlotElement);
    };

    private _attachDescription(slot: HTMLSlotElement) {
        // Removing the description fires slotchange, even after disconnect in
        // Firefox; rebuilding it then would loop forever.
        if (!this.isConnected) return;
        const first =
            slot
                .assignedElements({ flatten: true })
                .find((el): el is HTMLElement => el !== this._description) ?? null;
        if (first === this._trigger && this._description?.parentElement === this) return;
        this._detachDescription();
        if (!first) return;

        const description = document.createElement('span');
        description.id = this._id;
        description.textContent = this.content;
        Object.assign(description.style, VISUALLY_HIDDEN);
        first.after(description);
        first.setAttribute('aria-describedby', this._id);
        this._trigger = first;
        this._description = description;
    }

    private _detachDescription() {
        if (this._trigger?.getAttribute('aria-describedby') === this._id) {
            this._trigger.removeAttribute('aria-describedby');
        }
        this._description?.remove();
        this._trigger = null;
        this._description = null;
    }

    override updated(changed: Map<string, unknown>) {
        if (changed.has('content') && this._description) {
            this._description.textContent = this.content;
        }
        if (changed.has('_visible') && this._visible) this._keepInViewport();
    }

    /*
     * A centred bubble on a trigger near the edge of a narrow screen ran
     * off it (or touched it, in Firefox at 375px). Measure with no nudge,
     * then slide it back inside the margin.
     */
    private _keepInViewport() {
        if (this.placement !== 'top' && this.placement !== 'bottom') return;
        const bubble = this.renderRoot.querySelector<HTMLElement>('.bubble');
        if (!bubble) return;
        bubble.style.setProperty('--_nudge', '0px');
        const { left, right } = bubble.getBoundingClientRect();
        const viewportRight = document.documentElement.clientWidth - VIEWPORT_MARGIN_PX;
        let nudge = 0;
        if (left < VIEWPORT_MARGIN_PX) nudge = VIEWPORT_MARGIN_PX - left;
        else if (right > viewportRight) nudge = viewportRight - right;
        bubble.style.setProperty('--_nudge', `${nudge}px`);
    }

    private _normalizeLength(v: string | number): string {
        if (typeof v === 'number') return `${v}px`;
        // Digit-only string (e.g. "400" from HTML attribute) → treat as px.
        // String with a unit (e.g. "20rem", "50%") → use as-is.
        return /^\d+(\.\d+)?$/.test(v) ? `${v}px` : v;
    }

    override render() {
        const bubbleStyle = styleMap({
            maxWidth: `min(${this._normalizeLength(this.maxWidth)}, calc(100vw - ${2 * VIEWPORT_MARGIN_PX}px))`,
            minWidth: this._normalizeLength(this.minWidth),
        });
        return html`
            <slot @slotchange=${this._onSlotChange}></slot>
            <span
                role="tooltip"
                aria-hidden="true"
                class="bubble"
                part="bubble"
                data-visible=${this._visible ? 'true' : 'false'}
                style=${bubbleStyle}
            >
                ${this.content}
            </span>
        `;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        'mfp-tooltip': MfpTooltip;
    }
}
