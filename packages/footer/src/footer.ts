import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';

export type FooterVariant = 'default' | 'brand' | 'dark';

/**
 * ::slotted() only reaches direct children, so a link inside a slotted
 * wrapper (the usual <nav><a></a></nav>) keeps the browser's blue, which
 * measured 1.6:1 on the brand and dark footers. This one rule goes in the
 * document (or the shadow root the footer lives in) instead. :where() keeps
 * its specificity at a bare `a`, so any class the app puts on a link wins.
 */
const LINK_RULE = ':where(mfp-footer) a { color: inherit; }';
let linkSheet: CSSStyleSheet | undefined;

function adoptLinkSheet(root: Node): void {
    if (!(root instanceof Document || root instanceof ShadowRoot)) return;
    if (!('adoptedStyleSheets' in root)) return;
    if (!linkSheet) {
        linkSheet = new CSSStyleSheet();
        linkSheet.replaceSync(LINK_RULE);
    }
    if (root.adoptedStyleSheets.includes(linkSheet)) return;
    root.adoptedStyleSheets = [...root.adoptedStyleSheets, linkSheet];
}

/**
 * `<mfp-footer>` — app footer shell. Slot-driven; consumers compose their
 * own content (copyright, links, social, sitemap, etc.).
 *
 *   <mfp-footer>
 *     <div>© 2026 LessonForge</div>
 *     <nav style="display: flex; gap: 16px;">
 *       <a href="/privacy">Privacy</a>
 *       <a href="/terms">Terms</a>
 *     </nav>
 *   </mfp-footer>
 *
 *   <mfp-footer variant="brand">…</mfp-footer>
 *   <mfp-footer variant="dark">…</mfp-footer>
 *
 * @slot - The footer content.
 * @csspart inner - The inner content wrapper.
 */
@customElement('mfp-footer')
export class MfpFooter extends LitElement {
    static override styles = css`
        :host {
            display: block;
            font-family: var(--font-family-sans, system-ui, -apple-system, sans-serif);
            font-size: var(--text-body-sm, 14px);
            line-height: var(--font-line-height-normal, 1.5);
            background: var(--color-background-subtle, #f9fafb);
            color: var(--color-text-muted, #6b7280);
            border-top: var(--size-border-width-thin, 1px) solid
                var(--color-border-default, #e5e7eb);
        }

        :host([variant='brand']) {
            background: var(--color-brand-primary, #2563eb);
            color: var(--color-brand-primary-fg, #ffffff);
            border-top-color: var(--color-brand-primary-emphasis, #1e40af);
        }

        :host([variant='dark']) {
            /* text-default fallback: tokens 0.9.x has no background-inverse, and
               its dark theme flips text-inverse, so the surface must flip too. */
            background: var(--color-background-inverse, var(--color-text-default, #111827));
            color: var(--color-text-inverse-muted, #d1d5db);
            border-top-color: var(--color-background-inverse, var(--color-text-default, #111827));
        }

        .inner {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: var(--space-inline-md, 16px);
            padding: var(--space-component-md, 16px) var(--space-component-lg, 20px);
            flex-wrap: wrap;
        }

        ::slotted(*) {
            color: inherit;
        }
    `;

    @property({ reflect: true }) variant: FooterVariant = 'default';

    override connectedCallback() {
        super.connectedCallback();
        adoptLinkSheet(this.getRootNode());
    }

    override render() {
        return html` <footer class="inner" part="inner"><slot></slot></footer> `;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        'mfp-footer': MfpFooter;
    }
}
