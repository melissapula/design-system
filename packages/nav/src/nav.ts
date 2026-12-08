import { LitElement, html, svg, css, nothing } from 'lit';
import { customElement, property, queryAssignedElements, state } from 'lit/decorators.js';

export type NavOrientation = 'horizontal' | 'vertical';
export type NavVariant = 'default' | 'brand';

/**
 * `<mfp-nav-bar>` — horizontal top navigation. Three slots:
 *
 *   - `brand` (left): logo or app name (use an <a href="/"> for the home link).
 *   - default (center): nav items.
 *   - `actions` (right): user menu, search, theme toggle, etc.
 *
 *   <mfp-nav-bar>
 *     <a slot="brand" href="/"><strong>LessonForge</strong></a>
 *     <mfp-nav-item href="/lessons" active>Lessons</mfp-nav-item>
 *     <mfp-nav-item href="/settings">Settings</mfp-nav-item>
 *     <div slot="actions">
 *       <mfp-icon-button label="Search"><span aria-hidden="true">🔍</span></mfp-icon-button>
 *     </div>
 *   </mfp-nav-bar>
 *
 * Set `sticky` to keep the bar pinned to the top while scrolling.
 *
 * **Responsive**: below `breakpoint` (default 768px) the nav items and
 * actions collapse into a hamburger-toggleable dropdown panel anchored
 * to the bottom of the bar. Item `orientation` flips to `vertical`
 * automatically. Close triggers: hamburger click, item activation,
 * Escape key, or click outside the bar.
 *
 * @slot brand - The logo or site name.
 * @slot - `<mfp-nav-item>` links.
 * @slot actions - Controls at the end of the bar, such as a button.
 * @csspart menu-toggle - The mobile menu button.
 * @csspart menu - The collapsible menu holding the items and actions.
 * @cssprop --mfp-nav-item-fg - Item text color. Set here to restyle every item in the bar.
 * @cssprop --mfp-nav-item-fg-strong - Item text color on hover.
 * @cssprop --mfp-nav-item-hover-bg - Item background on hover.
 * @cssprop --mfp-nav-item-active-bg - Background of the current item.
 * @cssprop --mfp-nav-item-active-fg - Text color of the current item.
 */
@customElement('mfp-nav-bar')
export class MfpNavBar extends LitElement {
    static override styles = css`
        :host {
            display: block;
            position: relative;
            font-family: var(--font-family-sans, system-ui, -apple-system, sans-serif);
            /*
             * Surface tokens — these cascade into <mfp-nav-item>'s shadow DOM
             * via CSS custom properties (which DO pierce shadow boundaries),
             * so changing them here re-skins active/hover/text states on
             * every item without the item needing to know what surface it's
             * sitting on.
             */
            background: var(--color-background-default, #ffffff);
            color: var(--color-text-default, #111827);
            border-bottom: var(--size-border-width-thin, 1px) solid
                var(--color-border-default, #e5e7eb);
            --mfp-nav-item-fg: var(--color-text-muted, #6b7280);
            --mfp-nav-item-fg-strong: var(--color-text-default, #111827);
            --mfp-nav-item-hover-bg: var(--color-background-subtle, #f9fafb);
            --mfp-nav-item-active-bg: var(--color-brand-primary-subtle, #eff6ff);
            --mfp-nav-item-active-fg: var(--color-brand-primary-emphasis, #1e40af);
        }

        :host([variant='brand']) {
            background: var(--color-brand-primary, #2563eb);
            color: var(--color-brand-primary-fg, #ffffff);
            border-bottom-color: var(--color-brand-primary-emphasis, #1e40af);
            /* Items use the full fg color: white at 78% opacity measured ~3.7:1 on
               the blue, emerald and orange bars. The ring takes the fg color too,
               because the default ring is the brand color, invisible on this bar. */
            --mfp-nav-item-fg: var(--color-brand-primary-fg, #ffffff);
            --focus-ring-color: var(--color-brand-primary-fg, #ffffff);
            --mfp-nav-item-fg-strong: var(--color-brand-primary-fg, #ffffff);
            --mfp-nav-item-hover-bg: rgba(255, 255, 255, 0.12);
            --mfp-nav-item-active-bg: rgba(255, 255, 255, 0.2);
            --mfp-nav-item-active-fg: var(--color-brand-primary-fg, #ffffff);
        }

        :host([sticky]) {
            position: sticky;
            top: 0;
            z-index: var(--z-sticky, 200);
        }

        .bar {
            display: flex;
            align-items: center;
            gap: var(--size-spacing-4, 16px);
            padding: var(--size-spacing-3, 12px) var(--size-spacing-5, 20px);
            min-height: 56px;
        }

        .brand {
            display: flex;
            align-items: center;
            min-width: 0;
            flex: 0 1 auto;
        }

        .menu {
            display: flex;
            align-items: center;
            gap: var(--size-spacing-4, 16px);
            flex: 1 1 auto;
            min-width: 0;
            justify-content: space-between;
        }

        .nav {
            display: flex;
            align-items: center;
            gap: var(--size-spacing-1, 4px);
            flex: 1 1 auto;
            min-width: 0;
            overflow-x: auto;
        }

        .actions {
            display: flex;
            align-items: center;
            gap: var(--size-spacing-2, 8px);
            flex: 0 0 auto;
        }

        .menu-toggle {
            display: none;
            align-items: center;
            justify-content: center;
            width: 40px;
            height: 40px;
            margin-left: auto;
            background: none;
            border: var(--size-border-width-thin, 1px) solid transparent;
            border-radius: var(--radius-control, 8px);
            /*
             * Pull from the same surface token the nav items use — this
             * is set by the host's variant selectors above (white for the
             * brand variant, dark for default), so the hamburger glyph
             * always contrasts with the bar's background. "color: inherit"
             * was unreliable here because "currentColor" in the SVG didn't
             * always resolve through the host → button chain.
             */
            color: var(--mfp-nav-item-fg-strong, var(--color-text-default, #111827));
            cursor: pointer;
            transition:
                background var(--motion-duration-fast, 150ms) var(--motion-easing-standard, ease),
                border-color var(--motion-duration-fast, 150ms) var(--motion-easing-standard, ease);
        }

        .menu-toggle:hover {
            background: var(--mfp-nav-item-hover-bg, var(--color-background-subtle, #f9fafb));
        }

        .menu-toggle:focus-visible {
            outline: var(--focus-ring-width, 2px) var(--focus-ring-style, solid)
                var(--focus-ring-color, #2563eb);
            outline-offset: var(--focus-ring-offset, 2px);
        }

        .menu-toggle svg {
            width: 22px;
            height: 22px;
        }

        ::slotted([slot='brand']) {
            font-size: var(--text-body-lg, 18px);
            color: inherit;
            text-decoration: none;
            white-space: nowrap;
        }

        /*
         * Collapsed (mobile) layout — triggered by JS adding [data-collapsed]
         * when the host's width drops below the breakpoint. Pure-CSS @media
         * queries can't use a JS-configurable breakpoint, and container
         * queries don't help here because the nav-item orientation flip
         * has to happen in JS anyway (the orientation lives on the child
         * element's attribute, not in styles we control from here).
         */
        :host([data-collapsed]) .menu-toggle {
            display: inline-flex;
        }

        :host([data-collapsed]) .menu {
            display: none;
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            flex-direction: column;
            align-items: stretch;
            gap: 0;
            padding: var(--size-spacing-2, 8px);
            /*
             * Explicit background, not "inherit". "inherit" would resolve
             * from .bar (the parent), which has no explicit background and
             * therefore computes to transparent — making the dropdown panel
             * see-through and the page content visible behind it.
             */
            background: var(--color-background-default, #ffffff);
            color: var(--color-text-default, #111827);
            border-top: var(--size-border-width-thin, 1px) solid
                var(--color-border-default, #e5e7eb);
            box-shadow: var(--elevation-overlay, 0 4px 6px -1px rgba(0, 0, 0, 0.1));
            z-index: var(--z-dropdown, 100);
        }

        :host([variant='brand'][data-collapsed]) .menu {
            background: var(--color-brand-primary, #2563eb);
            color: var(--color-brand-primary-fg, #ffffff);
            border-top-color: var(--color-brand-primary-emphasis, #1e40af);
        }

        /*
         * Belt-and-suspenders: explicit color override for the hamburger
         * under the brand variant. Relying on the surface-token cascade
         * was unreliable in some consuming apps, so set the color directly
         * with a higher-specificity selector that wins.
         */
        :host([variant='brand']) .menu-toggle {
            color: var(--color-brand-primary-fg, #ffffff);
        }

        :host([data-collapsed][menu-open]) .menu {
            display: flex;
        }

        /*
         * Nav items: stack vertically, full-width, in the collapsed dropdown.
         */
        :host([data-collapsed]) .nav {
            flex-direction: column;
            align-items: stretch;
            flex: 0 0 auto;
            width: 100%;
            overflow: visible;
            gap: var(--size-spacing-1, 4px);
        }

        /*
         * Actions: their own row at the bottom of the dropdown, right-
         * aligned (where users expect "secondary chrome" — theme picker,
         * user menu, etc. — to live on mobile). Separated from the nav
         * items above by a subtle hairline so it doesn't look like part
         * of the nav list.
         */
        :host([data-collapsed]) .actions {
            flex-direction: row;
            align-items: center;
            justify-content: flex-end;
            flex: 0 0 auto;
            width: 100%;
            overflow: visible;
            gap: var(--size-spacing-2, 8px);
            margin-top: var(--size-spacing-2, 8px);
            padding-top: var(--size-spacing-3, 12px);
            border-top: 1px solid var(--color-border-default, rgba(128, 128, 128, 0.2));
        }

        :host([variant='brand'][data-collapsed]) .actions {
            border-top-color: rgba(255, 255, 255, 0.15);
        }
    `;

    @property({ type: Boolean, reflect: true }) sticky = false;
    @property({ reflect: true }) variant: NavVariant = 'default';

    /**
     * Accessible name of the navigation landmark. Give each nav bar on a
     * page a distinct label (e.g. "Main", "Account").
     */
    @property() label = 'Main';

    /**
     * Width (px) below which the bar collapses into a hamburger-toggleable
     * dropdown. Set to 0 to disable responsive collapse entirely.
     */
    @property({ type: Number }) breakpoint = 768;

    /**
     * Whether the collapsed dropdown menu is open. No effect above the
     * breakpoint. Reflected for CSS / test hooks.
     */
    @property({ type: Boolean, reflect: true, attribute: 'menu-open' })
    menuOpen = false;

    /** Accessible name of the menu button while the menu is closed. */
    @property({ attribute: 'open-menu-label' }) openMenuLabel = 'Open menu';

    /** Accessible name of the menu button while the menu is open. */
    @property({ attribute: 'close-menu-label' }) closeMenuLabel = 'Close menu';

    @queryAssignedElements({ selector: 'mfp-nav-item' })
    private _items!: MfpNavItem[];

    private _ro?: ResizeObserver;
    private _isCollapsed = false;

    private _syncOrientation(orientation: NavOrientation) {
        for (const item of this._items) item.orientation = orientation;
    }

    private _setCollapsed(collapsed: boolean) {
        if (collapsed === this._isCollapsed) return;
        this._isCollapsed = collapsed;
        this.toggleAttribute('data-collapsed', collapsed);
        this._syncOrientation(collapsed ? 'vertical' : 'horizontal');
        if (!collapsed) this.menuOpen = false;
    }

    private _onResize = (entries: ResizeObserverEntry[]) => {
        if (!this.breakpoint) return;
        const entry = entries[0];
        if (!entry) return;
        this._setCollapsed(entry.contentRect.width < this.breakpoint);
    };

    private _onDocumentClick = (e: MouseEvent) => {
        if (!this.menuOpen) return;
        if (!e.composedPath().includes(this)) this.menuOpen = false;
    };

    private _onKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape' && this.menuOpen) {
            this.menuOpen = false;
            this.renderRoot.querySelector<HTMLButtonElement>('.menu-toggle')?.focus();
        }
    };

    private _onToggleClick = () => {
        this.menuOpen = !this.menuOpen;
    };

    // Auto-close after the user activates a nav item — collapsed dropdowns
    // exist so the user can navigate, and the navigation has now happened.
    private _onMenuClick = (e: Event) => {
        if (!this.menuOpen) return;
        const target = e.target as HTMLElement;
        if (target.closest('mfp-nav-item')) this.menuOpen = false;
    };

    override firstUpdated() {
        this._syncOrientation('horizontal');
    }

    override connectedCallback() {
        super.connectedCallback();
        this._ro = new ResizeObserver(this._onResize);
        this._ro.observe(this);
        document.addEventListener('click', this._onDocumentClick);
        document.addEventListener('keydown', this._onKeyDown);
    }

    override disconnectedCallback() {
        super.disconnectedCallback();
        this._ro?.disconnect();
        document.removeEventListener('click', this._onDocumentClick);
        document.removeEventListener('keydown', this._onKeyDown);
    }

    private _onSlotChange = () => {
        this._syncOrientation(this._isCollapsed ? 'vertical' : 'horizontal');
    };

    override render() {
        return html`
            <nav class="bar" aria-label=${this.label || nothing}>
                <div class="brand"><slot name="brand"></slot></div>
                <button
                    class="menu-toggle"
                    type="button"
                    part="menu-toggle"
                    aria-label=${this.menuOpen ? this.closeMenuLabel : this.openMenuLabel}
                    aria-expanded=${this.menuOpen ? 'true' : 'false'}
                    aria-controls="mfp-nav-menu"
                    @click=${this._onToggleClick}
                >
                    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        ${this.menuOpen
                            ? svg`
                                  <g transform="rotate(45 12 12)">
                                      <rect x="3" y="11" width="18" height="2" rx="1"></rect>
                                  </g>
                                  <g transform="rotate(-45 12 12)">
                                      <rect x="3" y="11" width="18" height="2" rx="1"></rect>
                                  </g>
                              `
                            : svg`
                                  <rect x="3" y="6" width="18" height="2" rx="1"></rect>
                                  <rect x="3" y="11" width="18" height="2" rx="1"></rect>
                                  <rect x="3" y="16" width="18" height="2" rx="1"></rect>
                              `}
                    </svg>
                </button>
                <div class="menu" id="mfp-nav-menu" part="menu" @click=${this._onMenuClick}>
                    <div class="nav">
                        <slot @slotchange=${this._onSlotChange}></slot>
                    </div>
                    <div class="actions"><slot name="actions"></slot></div>
                </div>
            </nav>
        `;
    }
}

/**
 * `<mfp-side-nav>` — vertical side navigation. Default slot accepts
 * `<mfp-nav-item>` children (or any other content). Use the `header`
 * and `footer` slots for sticky sections.
 *
 *   <mfp-side-nav>
 *     <a slot="header" href="/"><strong>Acme</strong></a>
 *     <mfp-nav-item href="/dashboard" active>Dashboard</mfp-nav-item>
 *     <mfp-nav-item href="/team">Team</mfp-nav-item>
 *     <div slot="footer">v1.0.0</div>
 *   </mfp-side-nav>
 *
 * **Responsive**: below `breakpoint` (default 768px, measured against the
 * viewport) the side nav collapses to a menu button, and its contents open
 * as a drawer over the page. The drawer closes on Escape, a backdrop click
 * or choosing an item. Apps with their own menu button can hide the
 * built-in one with `::part(toggle)` and call `show()` / `close()`.
 *
 * @fires {Event} close - Fired when the drawer closes from Escape, a backdrop click, choosing an item or `close()`. Not fired when widening past the breakpoint removes the drawer.
 *
 * @slot header - Content above the items.
 * @slot - `<mfp-nav-item>` links.
 * @slot footer - Content below the items.
 * @csspart header - The header wrapper.
 * @csspart footer - The footer wrapper.
 * @csspart toggle - The menu button shown below the breakpoint.
 * @csspart drawer - The drawer that holds the side nav below the breakpoint.
 * @cssprop --mfp-nav-item-fg - Item text color. Set here to restyle every item in the side nav.
 * @cssprop --mfp-nav-item-fg-strong - Item text color on hover.
 * @cssprop --mfp-nav-item-hover-bg - Item background on hover.
 * @cssprop --mfp-nav-item-active-bg - Background of the current item.
 * @cssprop --mfp-nav-item-active-fg - Text color of the current item.
 */
@customElement('mfp-side-nav')
export class MfpSideNav extends LitElement {
    static override styles = css`
        :host {
            display: flex;
            flex-direction: column;
            font-family: var(--font-family-sans, system-ui, -apple-system, sans-serif);
            background: var(--color-background-default, #ffffff);
            border-right: var(--size-border-width-thin, 1px) solid
                var(--color-border-default, #e5e7eb);
            color: var(--color-text-default, #111827);
            width: 240px;
            min-height: 100%;
            --mfp-nav-item-fg: var(--color-text-muted, #6b7280);
            --mfp-nav-item-fg-strong: var(--color-text-default, #111827);
            --mfp-nav-item-hover-bg: var(--color-background-subtle, #f9fafb);
            --mfp-nav-item-active-bg: var(--color-brand-primary-subtle, #eff6ff);
            --mfp-nav-item-active-fg: var(--color-brand-primary-emphasis, #1e40af);
        }

        :host([variant='brand']) {
            background: var(--color-brand-primary, #2563eb);
            color: var(--color-brand-primary-fg, #ffffff);
            border-right-color: var(--color-brand-primary-emphasis, #1e40af);
            /* Items use the full fg color: white at 78% opacity measured ~3.7:1 on
               the blue, emerald and orange bars. The ring takes the fg color too,
               because the default ring is the brand color, invisible on this bar. */
            --mfp-nav-item-fg: var(--color-brand-primary-fg, #ffffff);
            --focus-ring-color: var(--color-brand-primary-fg, #ffffff);
            --mfp-nav-item-fg-strong: var(--color-brand-primary-fg, #ffffff);
            --mfp-nav-item-hover-bg: rgba(255, 255, 255, 0.12);
            --mfp-nav-item-active-bg: rgba(255, 255, 255, 0.2);
            --mfp-nav-item-active-fg: var(--color-brand-primary-fg, #ffffff);
        }

        .header,
        .footer {
            padding: var(--size-spacing-4, 16px);
        }

        .header {
            border-bottom: var(--size-border-width-thin, 1px) solid
                var(--color-border-default, #e5e7eb);
        }

        .items {
            flex: 1 1 auto;
            display: flex;
            flex-direction: column;
            gap: var(--size-spacing-1, 4px);
            padding: var(--size-spacing-3, 12px) var(--size-spacing-2, 8px);
            overflow-y: auto;
        }

        .footer {
            border-top: var(--size-border-width-thin, 1px) solid
                var(--color-border-default, #e5e7eb);
            font-size: var(--text-button, 14px);
            color: var(--color-text-muted, #6b7280);
        }

        /* Auto-hide empty header/footer slots */
        .header[data-empty],
        .footer[data-empty] {
            display: none;
        }

        /*
         * Collapsed: the host stops being the panel and its children render
         * in its place. display: contents keeps the host's custom properties
         * and colors inheriting into the toggle and the drawer.
         */
        :host([data-collapsed]) {
            display: contents;
        }

        .toggle {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 40px;
            height: 40px;
            margin: var(--size-spacing-2, 8px);
            padding: 0;
            background: none;
            border: var(--size-border-width-thin, 1px) solid transparent;
            border-radius: var(--radius-control, 8px);
            color: var(--color-text-default, #111827);
            cursor: pointer;
        }
        .toggle:hover {
            background: var(--color-background-subtle, #f9fafb);
        }
        .toggle:focus-visible {
            outline: var(--focus-ring-width, 2px) var(--focus-ring-style, solid)
                var(--focus-ring-color, #2563eb);
            outline-offset: var(--focus-ring-offset, 2px);
        }
        .toggle svg {
            width: 22px;
            height: 22px;
        }

        /* Layout only on [open], so the UA rule keeps a closed dialog hidden. */
        .drawer[open] {
            display: flex;
            flex-direction: column;
        }
        .drawer {
            box-sizing: border-box;
            margin: 0;
            inset: 0 auto 0 0;
            width: min(280px, 85vw);
            height: 100%;
            max-height: none;
            padding: 0;
            border: 0;
            border-right: var(--size-border-width-thin, 1px) solid
                var(--color-border-default, #e5e7eb);
            /* The host's computed colors, which follow its variant. */
            background: inherit;
            color: inherit;
            box-shadow: var(--elevation-float, 0 8px 24px rgba(0, 0, 0, 0.15));
        }
        .drawer::backdrop {
            background: var(--color-background-backdrop, rgba(0, 0, 0, 0.5));
        }
    `;

    @property({ reflect: true }) variant: NavVariant = 'default';

    /**
     * Viewport width (px) below which the side nav collapses into a menu
     * button and a drawer. Set to 0 to disable. Default: 768.
     */
    @property({ type: Number }) breakpoint = 768;

    /** Whether the drawer is open. No effect above the breakpoint. */
    @property({ type: Boolean, reflect: true }) open = false;

    /** Accessible name of the navigation landmark. */
    @property() label = 'Side navigation';

    /** Accessible name of the menu button shown below the breakpoint. */
    @property({ attribute: 'menu-label' }) menuLabel = 'Open navigation';

    /** Accessible name of the drawer shown below the breakpoint. */
    @property({ attribute: 'drawer-label' }) drawerLabel = 'Navigation';

    @state() private _collapsed = false;

    private _media?: MediaQueryList;

    @queryAssignedElements({ selector: 'mfp-nav-item' })
    private _items!: MfpNavItem[];

    private _syncOrientation() {
        for (const item of this._items) item.orientation = 'vertical';
    }

    override firstUpdated() {
        this._syncOrientation();
    }

    override connectedCallback() {
        super.connectedCallback();
        this._watchBreakpoint();
    }

    override disconnectedCallback() {
        super.disconnectedCallback();
        this._media?.removeEventListener('change', this._onMediaChange);
        this._media = undefined;
    }

    /** Opens the drawer. Does nothing above the breakpoint. */
    show() {
        if (this._collapsed) this.open = true;
    }

    /** Closes the drawer. */
    close() {
        this.open = false;
    }

    private _watchBreakpoint() {
        this._media?.removeEventListener('change', this._onMediaChange);
        this._media = this.breakpoint
            ? window.matchMedia(`(max-width: ${this.breakpoint - 0.02}px)`)
            : undefined;
        this._media?.addEventListener('change', this._onMediaChange);
        this._setCollapsed(this._media?.matches ?? false);
    }

    private _onMediaChange = (e: MediaQueryListEvent) => this._setCollapsed(e.matches);

    private _setCollapsed(collapsed: boolean) {
        this._collapsed = collapsed;
        this.toggleAttribute('data-collapsed', collapsed);
        if (!collapsed) this.open = false;
    }

    override willUpdate(changed: Map<string, unknown>) {
        if (changed.has('breakpoint') && this.hasUpdated) this._watchBreakpoint();
        if (changed.has('open') && this.open && !this._collapsed) this.open = false;
    }

    override updated(changed: Map<string, unknown>) {
        const dialog = this.renderRoot.querySelector<HTMLDialogElement>('.drawer');
        if (!dialog) return;
        if (this.open && !dialog.open) dialog.showModal();
        if (!this.open && dialog.open) dialog.close();
        if (changed.has('_collapsed')) this._syncOrientation();
    }

    /* The native dialog closed (Escape, close(), or a breakpoint change):
       sync `open`, return focus to the toggle and tell the app. */
    private _onDrawerClose = () => {
        this.open = false;
        this.renderRoot.querySelector<HTMLButtonElement>('.toggle')?.focus();
        this.dispatchEvent(new Event('close', { bubbles: true, composed: true }));
    };

    /* The drawer fills the dialog box, so a click whose target is the
       dialog itself landed on the backdrop. Choosing an item also closes it:
       the navigation the drawer exists for has happened. */
    private _onDrawerClick = (e: MouseEvent) => {
        const target = e.target as HTMLElement;
        if (target.classList.contains('drawer') || target.closest('mfp-nav-item')) this.close();
    };

    private _onItemsSlotChange = () => this._syncOrientation();

    private _onNamedSlotChange = (e: Event) => {
        const slot = e.target as HTMLSlotElement;
        const wrapper = slot.parentElement;
        if (!wrapper) return;
        const hasContent = slot.assignedNodes({ flatten: true }).length > 0;
        wrapper.toggleAttribute('data-empty', !hasContent);
    };

    override render() {
        const content = html`
            <div class="header" part="header" data-empty>
                <slot name="header" @slotchange=${this._onNamedSlotChange}></slot>
            </div>
            <nav class="items" aria-label=${this.label || nothing}>
                <slot @slotchange=${this._onItemsSlotChange}></slot>
            </nav>
            <div class="footer" part="footer" data-empty>
                <slot name="footer" @slotchange=${this._onNamedSlotChange}></slot>
            </div>
        `;
        if (!this._collapsed) return content;
        return html`
            <button
                class="toggle"
                part="toggle"
                type="button"
                aria-label=${this.menuLabel}
                aria-haspopup="dialog"
                aria-expanded=${this.open ? 'true' : 'false'}
                @click=${this.show}
            >
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <rect x="3" y="6" width="18" height="2" rx="1"></rect>
                    <rect x="3" y="11" width="18" height="2" rx="1"></rect>
                    <rect x="3" y="16" width="18" height="2" rx="1"></rect>
                </svg>
            </button>
            <dialog
                class="drawer"
                part="drawer"
                aria-label=${this.drawerLabel}
                @close=${this._onDrawerClose}
                @click=${this._onDrawerClick}
            >
                ${content}
            </dialog>
        `;
    }
}

/**
 * `<mfp-nav-item>` — a single nav entry. Works inside both `<mfp-nav-bar>`
 * and `<mfp-side-nav>`; the parent sets `orientation` on the item so its
 * styling adapts. Renders an `<a>` if `href` is set, otherwise a `<button>`
 * — consumers can listen for `click` events for SPA navigation.
 *
 * Mark the current page with the `active` attribute; it sets
 * `aria-current="page"` on the anchor.
 *
 * @slot icon - An icon before the label.
 * @slot - The link label.
 * @csspart link - The link or button element.
 * @cssprop --mfp-nav-item-fg - Text color. Usually inherited from the parent nav.
 * @cssprop --mfp-nav-item-fg-strong - Text color on hover.
 * @cssprop --mfp-nav-item-hover-bg - Background on hover.
 * @cssprop --mfp-nav-item-active-bg - Background when current.
 * @cssprop --mfp-nav-item-active-fg - Text color when current.
 */
@customElement('mfp-nav-item')
export class MfpNavItem extends LitElement {
    static override styles = css`
        :host {
            display: block;
            font-family: var(--font-family-sans, system-ui, -apple-system, sans-serif);
            font-size: var(--text-button, 14px);
            font-weight: var(--font-weight-medium, 500);
            /*
             * Surface tokens — set by the parent nav (mfp-nav-bar / mfp-side-nav)
             * via CSS custom properties that cascade into this shadow DOM.
             * Defaults here are what a standalone (no parent) item would use.
             */
            color: var(--mfp-nav-item-fg, var(--color-text-muted, #6b7280));
        }

        a,
        button {
            display: inline-flex;
            align-items: center;
            gap: var(--size-spacing-2, 8px);
            padding: var(--size-spacing-2, 8px) var(--size-spacing-3, 12px);
            border-radius: var(--radius-control, 8px);
            color: inherit;
            background: none;
            border: none;
            font: inherit;
            text-decoration: none;
            cursor: pointer;
            white-space: nowrap;
            transition:
                background var(--motion-duration-fast, 150ms) var(--motion-easing-standard, ease),
                color var(--motion-duration-fast, 150ms) var(--motion-easing-standard, ease);
        }

        /* Vertical (side nav) takes full row width */
        :host([orientation='vertical']) a,
        :host([orientation='vertical']) button {
            display: flex;
            box-sizing: border-box;
            width: 100%;
            justify-content: flex-start;
        }

        a:hover:not([aria-disabled]),
        button:hover:not(:disabled) {
            background: var(--mfp-nav-item-hover-bg, var(--color-background-subtle, #f9fafb));
            color: var(--mfp-nav-item-fg-strong, var(--color-text-default, #111827));
        }

        a:focus-visible,
        button:focus-visible {
            outline: var(--focus-ring-width, 2px) var(--focus-ring-style, solid)
                var(--focus-ring-color, #2563eb);
            outline-offset: var(--focus-ring-offset, 2px);
        }

        :host([active]) a,
        :host([active]) button {
            background: var(--mfp-nav-item-active-bg, var(--color-brand-primary-subtle, #eff6ff));
            color: var(--mfp-nav-item-active-fg, var(--color-brand-primary-emphasis, #1e40af));
            font-weight: var(--font-weight-semibold, 600);
        }

        :host([disabled]) a,
        :host([disabled]) button {
            opacity: var(--opacity-disabled, 0.5);
            cursor: not-allowed;
            pointer-events: none;
        }

        ::slotted([slot='icon']) {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 1.2em;
            height: 1.2em;
            flex: none;
            line-height: 1;
        }

        @media (prefers-reduced-motion: reduce) {
            a,
            button {
                transition: none;
            }
        }
    `;

    @property() href = '';
    @property({ type: Boolean, reflect: true }) active = false;
    @property({ type: Boolean, reflect: true }) disabled = false;
    @property({ reflect: true }) orientation: NavOrientation = 'horizontal';

    private _onClick = (e: MouseEvent) => {
        if (this.disabled) {
            e.preventDefault();
            e.stopPropagation();
        }
    };

    override render() {
        const content = html`
            <slot name="icon"></slot>
            <span class="label"><slot></slot></span>
        `;

        if (this.href) {
            return html`
                <a
                    part="link"
                    href=${this.href}
                    aria-current=${this.active ? 'page' : nothing}
                    aria-disabled=${this.disabled ? 'true' : nothing}
                    @click=${this._onClick}
                >
                    ${content}
                </a>
            `;
        }
        return html`
            <button
                type="button"
                part="link"
                ?disabled=${this.disabled}
                aria-current=${this.active ? 'page' : nothing}
            >
                ${content}
            </button>
        `;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        'mfp-nav-bar': MfpNavBar;
        'mfp-side-nav': MfpSideNav;
        'mfp-nav-item': MfpNavItem;
    }
}
