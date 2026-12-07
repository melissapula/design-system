import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';

export type SpinnerSize = 'sm' | 'md' | 'lg' | 'xl';

@customElement('mfp-spinner')
export class MfpSpinner extends LitElement {
    static override styles = css`
        :host {
            display: inline-block;
            color: var(--color-brand-primary, #2563eb);
        }

        .ring {
            width: 1em;
            height: 1em;
            border: 0.15em solid currentColor;
            border-top-color: transparent;
            border-radius: 50%;
            animation: mfp-spinner-spin 0.7s linear infinite;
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

        :host(:not([size])),
        :host([size='md']) {
            font-size: var(--size-icon-lg, 24px);
        }
        :host([size='sm']) {
            font-size: var(--size-icon-sm, 16px);
        }
        :host([size='lg']) {
            font-size: var(--size-icon-xl, 32px);
        }
        :host([size='xl']) {
            font-size: 48px;
        }

        /* Forced colors make the transparent top border opaque, which turns
           the spinner into a still, closed ring. */
        @media (forced-colors: active) {
            .ring {
                border-color: CanvasText;
                border-top-color: Canvas;
            }
        }

        @keyframes mfp-spinner-spin {
            to {
                transform: rotate(360deg);
            }
        }

        @media (prefers-reduced-motion: reduce) {
            .ring {
                animation-duration: 2s;
            }
        }
    `;

    @property({ reflect: true }) size: SpinnerSize = 'md';
    @property() label = 'Loading';

    // A live region announces its text content, not its aria-label, so the
    // label is visually hidden text inside the status element.
    override render() {
        return html`<div role="status">
            <div class="ring" aria-hidden="true"></div>
            <span class="visually-hidden">${this.label}</span>
        </div>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        'mfp-spinner': MfpSpinner;
    }
}
