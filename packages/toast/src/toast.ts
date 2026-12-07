import { LitElement, html, css, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';

export type ToastVariant = 'info' | 'success' | 'warning' | 'error';

/**
 * A toast message. Usually created with `showToast()`.
 *
 * The `duration` timer pauses while the pointer is over the toast or focus
 * is inside it, and resumes with the time that was left. Changing
 * `duration` after the toast is shown restarts the timer with the new
 * value.
 *
 * On its own, a toast is a live region: `role="alert"` for the error
 * variant, `role="status"` otherwise. Inside an element with `aria-live`
 * (such as the `showToast()` container) it leaves announcing to that
 * element, so the message isn't nested in two live regions.
 *
 * @fires {CustomEvent} dismiss - Fired when the toast is dismissed (close button or `duration` timer), just before it removes itself.
 *
 * @slot - The message, when `message` is not set.
 */
@customElement('mfp-toast')
export class MfpToast extends LitElement {
    static override styles = css`
        :host {
            display: block;
            font-family: var(--font-family-sans, system-ui, -apple-system, sans-serif);
            font-size: var(--text-body-sm, 14px);
            line-height: var(--font-line-height-normal, 1.5);
            /* text-default fallback: tokens 0.9.x has no background-inverse, and
               its dark theme flips text-inverse, so the surface must flip too. */
            background: var(--color-background-inverse, var(--color-text-default, #111827));
            color: var(--color-text-inverse, #ffffff);
            padding: var(--space-component-md, 12px) var(--space-component-lg, 16px);
            border-radius: var(--radius-control, 8px);
            box-shadow: var(--elevation-float, 0 8px 24px rgba(0, 0, 0, 0.15));
            min-width: 240px;
            max-width: 360px;
            display: flex;
            align-items: center;
            gap: var(--space-inline-md, 12px);
            animation: mfp-toast-in var(--motion-duration-normal, 200ms)
                var(--motion-easing-decelerate, ease-out);
        }

        /* Each solid has a paired -solid-fg token: dark on green and amber in
           every mode, and dark on red and blue in dark mode, where white fails.
           The neutral fallbacks cover tokens 1.0.0, which has no -solid-fg. */
        :host([variant='success']) {
            background: var(--color-status-success-solid, #16a34a);
            color: var(--color-status-success-solid-fg, var(--color-neutral-900, #111827));
        }
        :host([variant='warning']) {
            background: var(--color-status-warning-solid, #f59e0b);
            color: var(--color-status-warning-solid-fg, var(--color-neutral-900, #111827));
        }
        :host([variant='error']) {
            background: var(--color-status-error-solid, #dc2626);
            color: var(--color-status-error-solid-fg, var(--color-neutral-0, #ffffff));
        }
        :host([variant='info']) {
            background: var(--color-status-info-solid, #2563eb);
            color: var(--color-status-info-solid-fg, var(--color-neutral-0, #ffffff));
        }

        .message {
            flex: 1 1 auto;
        }

        .close {
            background: none;
            border: none;
            padding: var(--space-component-xs, 4px);
            margin: calc(-1 * var(--space-component-xs, 4px));
            cursor: pointer;
            color: inherit;
            border-radius: var(--size-radius-sm, 4px);
            opacity: var(--opacity-muted, 0.7);
            line-height: 0;
        }
        .close:hover {
            opacity: var(--opacity-full, 1);
        }

        @keyframes mfp-toast-in {
            from {
                opacity: 0;
                transform: translateY(8px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }

        @media (prefers-reduced-motion: reduce) {
            :host {
                animation: none;
            }
        }
    `;

    @property({ reflect: true }) variant: ToastVariant = 'info';
    @property() message = '';
    @property({ type: Number }) duration = 4000;
    /** Accessible name of the dismiss button. Translate it for non-English pages. */
    @property({ attribute: 'dismiss-label' }) dismissLabel = 'Dismiss';

    /** True when an ancestor already announces changes, so the toast shouldn't. */
    @state() private _inLiveRegion = false;

    private _timer?: ReturnType<typeof setTimeout>;
    /** Milliseconds left on the dismiss timer. */
    private _remaining = 0;
    private _timerStartedAt = 0;
    private _hovered = false;
    private _focused = false;

    override connectedCallback() {
        super.connectedCallback();
        this._inLiveRegion = this.parentElement?.closest('[aria-live]') != null;
        this.addEventListener('mouseenter', this._onMouseEnter);
        this.addEventListener('mouseleave', this._onMouseLeave);
        this.addEventListener('focusin', this._onFocusIn);
        this.addEventListener('focusout', this._onFocusOut);
        this._remaining = this.duration;
        this._startTimer();
    }

    override disconnectedCallback() {
        super.disconnectedCallback();
        this.removeEventListener('mouseenter', this._onMouseEnter);
        this.removeEventListener('mouseleave', this._onMouseLeave);
        this.removeEventListener('focusin', this._onFocusIn);
        this.removeEventListener('focusout', this._onFocusOut);
        this._stopTimer();
    }

    override updated(changed: Map<string, unknown>) {
        // The first value is handled in connectedCallback; restart on later changes.
        if (changed.has('duration') && changed.get('duration') !== undefined && this.isConnected) {
            this._stopTimer();
            this._remaining = this.duration;
            this._startTimer();
        }
    }

    private get _isPaused() {
        return this._hovered || this._focused;
    }

    private _startTimer() {
        if (this._timer || this._remaining <= 0 || this._isPaused) return;
        this._timerStartedAt = Date.now();
        this._timer = setTimeout(this._dismiss, this._remaining);
    }

    /** Stop the timer and keep the time that was left. */
    private _stopTimer() {
        if (!this._timer) return;
        clearTimeout(this._timer);
        this._timer = undefined;
        this._remaining = Math.max(0, this._remaining - (Date.now() - this._timerStartedAt));
    }

    private _onMouseEnter = () => {
        this._hovered = true;
        this._stopTimer();
    };

    private _onMouseLeave = () => {
        this._hovered = false;
        this._startTimer();
    };

    private _onFocusIn = () => {
        this._focused = true;
        this._stopTimer();
    };

    private _onFocusOut = (e: FocusEvent) => {
        if (e.relatedTarget instanceof Node && this.contains(e.relatedTarget)) return;
        this._focused = false;
        this._startTimer();
    };

    private _dismiss = () => {
        this.dispatchEvent(new CustomEvent('dismiss', { bubbles: true, composed: true }));
        this.remove();
    };

    override render() {
        const role = this._inLiveRegion ? nothing : this.variant === 'error' ? 'alert' : 'status';
        return html`
            <span class="message" role=${role}>${this.message || html`<slot></slot>`}</span>
            <button
                type="button"
                class="close"
                aria-label=${this.dismissLabel}
                @click=${this._dismiss}
            >
                <svg viewBox="0 0 16 16" width="16" height="16" fill="none">
                    <path
                        d="M4 4l8 8M12 4l-8 8"
                        stroke="currentColor"
                        stroke-width="1.5"
                        stroke-linecap="round"
                    />
                </svg>
            </button>
        `;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        'mfp-toast': MfpToast;
    }
}

/*
 * Programmatic toast API. One container holds every toast. It is a manual
 * popover, so it renders in the top layer above page content, and it is
 * created when this module loads so its live regions exist before the
 * first toast is added (a live region added together with its content is
 * often not announced).
 *
 * A modal dialog makes everything outside it inert, popovers included, so
 * a toast over an open modal could be seen but not dismissed. While a
 * modal dialog has focus, showToast() moves the container inside that
 * dialog, and moves it back to document.body when the dialog closes.
 */
const CONTAINER_ID = 'mfp-toast-container';
const REGION_ATTR = 'data-mfp-toast-region';
const TOAST_GAP = '12px';
const SUPPORTS_POPOVER = typeof HTMLElement !== 'undefined' && 'popover' in HTMLElement.prototype;

type Politeness = 'polite' | 'assertive';

function createRegion(politeness: Politeness): HTMLElement {
    const region = document.createElement('div');
    region.setAttribute(REGION_ATTR, politeness);
    region.setAttribute('aria-live', politeness);
    region.setAttribute('aria-atomic', 'false');
    region.setAttribute('aria-relevant', 'additions');
    Object.assign(region.style, {
        display: 'flex',
        flexDirection: 'column-reverse',
        gap: TOAST_GAP,
    });
    return region;
}

function createContainer(): HTMLElement {
    const container = document.createElement('div');
    container.id = CONTAINER_ID;
    if (SUPPORTS_POPOVER) container.setAttribute('popover', 'manual');
    // No 'display' here: the UA hides a popover that isn't open with
    // display: none, and an inline display would override that.
    Object.assign(container.style, {
        position: 'fixed',
        inset: 'auto 24px 24px auto',
        margin: '0',
        padding: '0',
        border: '0',
        background: 'transparent',
        overflow: 'visible',
        zIndex: 'var(--z-toast, 600)',
        pointerEvents: 'none',
    });
    // Errors are announced assertively, the rest politely. The error
    // region sits below, closest to the corner.
    const stack = document.createElement('div');
    Object.assign(stack.style, { display: 'flex', flexDirection: 'column', gap: TOAST_GAP });
    stack.append(createRegion('polite'), createRegion('assertive'));
    container.append(stack);
    return container;
}

/** Re-show the popover so it stacks above anything that entered the top layer since. */
function bringToFront(container: HTMLElement): void {
    if (!SUPPORTS_POPOVER || !container.isConnected) return;
    if (container.matches(':popover-open')) container.hidePopover();
    container.showPopover();
}

/** The open modal dialog that holds focus, looking through shadow roots and slots. */
function focusedModalDialog(): HTMLDialogElement | null {
    let active = document.activeElement;
    while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
    let node: Node | null = active;
    while (node) {
        if (node instanceof HTMLDialogElement && node.matches(':modal')) return node;
        const slot: HTMLSlotElement | null = node instanceof Element ? node.assignedSlot : null;
        node = slot ?? node.parentNode ?? (node instanceof ShadowRoot ? node.host : null);
    }
    return null;
}

function getContainer(): HTMLElement {
    const existing = document.getElementById(CONTAINER_ID);
    if (existing) return existing;
    const container = createContainer();
    document.body.appendChild(container);
    bringToFront(container);
    return container;
}

/** Put the container where it can be seen and used: inside a focused modal, else in body. */
function placeContainer(container: HTMLElement): void {
    const dialog = focusedModalDialog();
    const host = dialog ?? document.body;
    if (container.parentNode !== host) {
        host.append(container);
        dialog?.addEventListener(
            'close',
            () => {
                if (container.parentNode !== dialog) return;
                document.body.append(container);
                bringToFront(container);
            },
            { once: true },
        );
    }
    bringToFront(container);
}

if (typeof document !== 'undefined') {
    if (document.body) getContainer();
    else document.addEventListener('DOMContentLoaded', () => getContainer(), { once: true });
}

export interface ToastOptions {
    message: string;
    variant?: ToastVariant;
    duration?: number;
    /** Accessible name of the dismiss button. Default: 'Dismiss'. */
    dismissLabel?: string;
}

/**
 * Show a toast notification.
 *
 *   showToast({ message: 'Saved!', variant: 'success' });
 *   showToast({ message: 'Connection lost.', variant: 'error', duration: 8000 });
 *
 * Returns the created `<mfp-toast>` element so callers can dismiss it
 * imperatively by calling `.remove()`.
 *
 * Toasts show above an open `<mfp-modal>` or other modal dialog and can be
 * dismissed there, as long as the dialog holds focus when the toast is
 * shown. A modal opened after a toast covers that toast until the next
 * `showToast()` call.
 */
export function showToast(options: ToastOptions): MfpToast {
    const container = getContainer();
    placeContainer(container);
    const toast = document.createElement('mfp-toast');
    toast.message = options.message;
    if (options.variant) toast.variant = options.variant;
    if (options.duration !== undefined) toast.duration = options.duration;
    if (options.dismissLabel) toast.dismissLabel = options.dismissLabel;
    toast.style.pointerEvents = 'auto';
    const politeness: Politeness = toast.variant === 'error' ? 'assertive' : 'polite';
    const region = container.querySelector(`[${REGION_ATTR}="${politeness}"]`) ?? container;
    region.appendChild(toast);
    return toast;
}
