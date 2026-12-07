import { expect, fixture, html, oneEvent, waitUntil } from '@open-wc/testing';
import { sendKeys } from '@web/test-runner-commands';
import './nav.js';
import type { MfpNavBar, MfpNavItem, MfpSideNav } from './nav.js';

/** Short label for an element, for failure messages. */
function nameOf(node: Element | null | undefined): string {
    if (!node) return 'nothing';
    const id = node.id ? `#${node.id}` : '';
    const cls =
        typeof node.className === 'string' && node.className
            ? `.${node.className.split(' ')[0]}`
            : '';
    return `<${node.tagName.toLowerCase()}${id}${cls}>`;
}

/**
 * Assert which element has focus in `root`. Compares by identity, but fails
 * with element names: chai stalls formatting Lit elements in a failed equal.
 */
function expectFocused(
    expected: Element | null | undefined,
    root: Document | ShadowRoot = document,
) {
    const actual = root.activeElement;
    expect(
        actual === expected,
        `expected focus on ${nameOf(expected)}, got ${nameOf(actual)}`,
    ).to.equal(true);
}

describe('<mfp-nav-item>', () => {
    it('renders an <a> when href is set', async () => {
        const el = await fixture<MfpNavItem>(html`<mfp-nav-item href="/home">Home</mfp-nav-item>`);
        await el.updateComplete;
        const link = el.shadowRoot?.querySelector('a');
        expect(link).to.exist;
        expect(link?.getAttribute('href')).to.equal('/home');
    });

    it('renders a <button> when no href is set', async () => {
        const el = await fixture<MfpNavItem>(html`<mfp-nav-item>Click</mfp-nav-item>`);
        await el.updateComplete;
        expect(el.shadowRoot?.querySelector('button')).to.exist;
        expect(el.shadowRoot?.querySelector('a')).to.equal(null);
    });

    it('sets aria-current="page" when active', async () => {
        const el = await fixture<MfpNavItem>(
            html`<mfp-nav-item href="/x" active>Active</mfp-nav-item>`,
        );
        await el.updateComplete;
        const link = el.shadowRoot?.querySelector('a');
        expect(link?.getAttribute('aria-current')).to.equal('page');
    });

    it('does not set aria-current when not active', async () => {
        const el = await fixture<MfpNavItem>(html`<mfp-nav-item href="/x">Inactive</mfp-nav-item>`);
        await el.updateComplete;
        const link = el.shadowRoot?.querySelector('a');
        expect(link?.getAttribute('aria-current')).to.equal(null);
    });

    it('prevents click when disabled', async () => {
        const el = await fixture<MfpNavItem>(
            html`<mfp-nav-item href="/x" disabled>Disabled</mfp-nav-item>`,
        );
        await el.updateComplete;
        let defaultPrevented = false;
        el.shadowRoot!.querySelector('a')!.addEventListener('click', (e) => {
            defaultPrevented = e.defaultPrevented;
        });
        const click = new MouseEvent('click', { bubbles: true, cancelable: true });
        el.shadowRoot!.querySelector('a')!.dispatchEvent(click);
        expect(defaultPrevented).to.equal(true);
    });
});

describe('<mfp-nav-bar>', () => {
    it('propagates horizontal orientation to nav items', async () => {
        const el = await fixture<MfpNavBar>(html`
            <mfp-nav-bar>
                <mfp-nav-item href="/a">A</mfp-nav-item>
                <mfp-nav-item href="/b">B</mfp-nav-item>
            </mfp-nav-bar>
        `);
        await el.updateComplete;
        const items = el.querySelectorAll<MfpNavItem>('mfp-nav-item');
        expect(items[0]!.orientation).to.equal('horizontal');
        expect(items[1]!.orientation).to.equal('horizontal');
    });

    it('renders sticky positioning when sticky attribute is set', async () => {
        const el = await fixture<MfpNavBar>(html`<mfp-nav-bar sticky></mfp-nav-bar>`);
        await el.updateComplete;
        expect(el.hasAttribute('sticky')).to.equal(true);
    });

    describe('responsive collapse', () => {
        it('exposes a menu-toggle button with correct aria attributes', async () => {
            const el = await fixture<MfpNavBar>(html`
                <mfp-nav-bar>
                    <mfp-nav-item href="/a">A</mfp-nav-item>
                </mfp-nav-bar>
            `);
            await el.updateComplete;
            const toggle = el.shadowRoot!.querySelector<HTMLButtonElement>('.menu-toggle')!;
            expect(toggle.getAttribute('aria-expanded')).to.equal('false');
            expect(toggle.getAttribute('aria-controls')).to.equal('mfp-nav-menu');
            expect(toggle.getAttribute('aria-label')).to.equal('Open menu');
        });

        it('toggles menuOpen + aria-expanded when the hamburger is clicked', async () => {
            const el = await fixture<MfpNavBar>(html`<mfp-nav-bar></mfp-nav-bar>`);
            await el.updateComplete;
            const toggle = el.shadowRoot!.querySelector<HTMLButtonElement>('.menu-toggle')!;
            toggle.click();
            await el.updateComplete;
            expect(el.menuOpen).to.equal(true);
            expect(toggle.getAttribute('aria-expanded')).to.equal('true');
            expect(toggle.getAttribute('aria-label')).to.equal('Close menu');
            toggle.click();
            await el.updateComplete;
            expect(el.menuOpen).to.equal(false);
        });

        it('closes the menu when Escape is pressed', async () => {
            const el = await fixture<MfpNavBar>(html`<mfp-nav-bar></mfp-nav-bar>`);
            el.menuOpen = true;
            await el.updateComplete;
            document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
            await el.updateComplete;
            expect(el.menuOpen).to.equal(false);
        });

        it('closes the menu when an item is activated', async () => {
            const el = await fixture<MfpNavBar>(html`
                <mfp-nav-bar>
                    <mfp-nav-item href="#one">One</mfp-nav-item>
                </mfp-nav-bar>
            `);
            el.menuOpen = true;
            await el.updateComplete;
            const item = el.querySelector('mfp-nav-item')!;
            // Click bubbles up through the menu wrapper, where the bar listens.
            item.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
            await el.updateComplete;
            expect(el.menuOpen).to.equal(false);
        });

        it('renders the hamburger icon in the correct SVG namespace', async () => {
            // Regression: the conditional inside the <svg> previously used Lit's
            // `html` tag, which creates elements in the HTML namespace. SVG-
            // namespaced <rect> elements only render if created via the SVG
            // namespace — anything else paints as zero-width unknown nodes.
            const el = await fixture<MfpNavBar>(html`<mfp-nav-bar></mfp-nav-bar>`);
            await el.updateComplete;
            const rects = el.shadowRoot!.querySelectorAll('.menu-toggle svg rect');
            expect(rects.length).to.be.greaterThan(0);
            for (const rect of rects) {
                expect(rect.namespaceURI).to.equal('http://www.w3.org/2000/svg');
            }
        });

        it('reflects menu-open as an attribute for CSS hooks', async () => {
            const el = await fixture<MfpNavBar>(html`<mfp-nav-bar></mfp-nav-bar>`);
            el.menuOpen = true;
            await el.updateComplete;
            expect(el.hasAttribute('menu-open')).to.equal(true);
            el.menuOpen = false;
            await el.updateComplete;
            expect(el.hasAttribute('menu-open')).to.equal(false);
        });
    });
});

describe('<mfp-nav-bar> keyboard', () => {
    /** A nav bar forced into its collapsed (hamburger) layout. */
    async function setup() {
        const wrapper = await fixture<HTMLDivElement>(html`
            <div>
                <button id="before">Before</button>
                <mfp-nav-bar breakpoint="100000">
                    <mfp-nav-item href="#one">One</mfp-nav-item>
                    <mfp-nav-item href="#two">Two</mfp-nav-item>
                    <button slot="actions" id="action">Sign in</button>
                </mfp-nav-bar>
            </div>
        `);
        const el = wrapper.querySelector<MfpNavBar>('mfp-nav-bar')!;
        await waitUntil(() => el.hasAttribute('data-collapsed'), 'nav bar never collapsed');
        const toggle = el.shadowRoot!.querySelector<HTMLButtonElement>('.menu-toggle')!;
        return { wrapper, el, toggle };
    }

    /** Tab to the hamburger and press Enter to open the menu. */
    async function openWithKeyboard(wrapper: HTMLElement, el: MfpNavBar) {
        wrapper.querySelector<HTMLButtonElement>('#before')!.focus();
        await sendKeys({ press: 'Tab' });
        await sendKeys({ press: 'Enter' });
        await el.updateComplete;
    }

    it('Tab reaches the menu toggle and Enter opens the menu', async () => {
        const { wrapper, el, toggle } = await setup();
        await openWithKeyboard(wrapper, el);
        expectFocused(toggle, el.shadowRoot!);
        expect(el.menuOpen).to.equal(true);
        expect(toggle.getAttribute('aria-expanded')).to.equal('true');
    });

    /*
     * Whether Tab stops on links is up to the engine and platform: WebKit on
     * Windows follows Safari's default and skips every link, while WebKit on
     * Linux stops on them. The nav must match a plain link, so ask the engine
     * rather than guessing from the user agent.
     */
    async function linksAreInTabOrder(): Promise<boolean> {
        const probe = await fixture<HTMLDivElement>(html`
            <div>
                <button id="probe-before">Before</button>
                <a href="#probe">Link</a>
            </div>
        `);
        probe.querySelector<HTMLButtonElement>('#probe-before')!.focus();
        await sendKeys({ press: 'Tab' });
        return document.activeElement === probe.querySelector('a');
    }

    it('Tab moves through the open menu items, then the actions, in order', async () => {
        const linksInTabOrder = await linksAreInTabOrder();
        const { wrapper, el } = await setup();
        await openWithKeyboard(wrapper, el);
        const [one, two] = el.querySelectorAll('mfp-nav-item');
        const expected = linksInTabOrder
            ? [one, two, el.querySelector('#action')]
            : [el.querySelector('#action')];
        for (const stop of expected) {
            await sendKeys({ press: 'Tab' });
            expectFocused(stop);
        }
    });

    it('Escape closes the menu and returns focus to the toggle', async () => {
        const { wrapper, el, toggle } = await setup();
        await openWithKeyboard(wrapper, el);
        await sendKeys({ press: 'Tab' });
        await sendKeys({ press: 'Escape' });
        await el.updateComplete;
        expect(el.menuOpen).to.equal(false);
        expect(toggle.getAttribute('aria-expanded')).to.equal('false');
        expectFocused(toggle, el.shadowRoot!);
    });
});

describe('<mfp-side-nav>', () => {
    it('propagates vertical orientation to nav items', async () => {
        const el = await fixture<MfpSideNav>(html`
            <mfp-side-nav>
                <mfp-nav-item href="/a">A</mfp-nav-item>
                <mfp-nav-item href="/b">B</mfp-nav-item>
            </mfp-side-nav>
        `);
        await el.updateComplete;
        const items = el.querySelectorAll<MfpNavItem>('mfp-nav-item');
        expect(items[0]!.orientation).to.equal('vertical');
        expect(items[1]!.orientation).to.equal('vertical');
    });

    it('hides empty header and footer slots', async () => {
        const el = await fixture<MfpSideNav>(html`
            <mfp-side-nav>
                <mfp-nav-item href="/a">A</mfp-nav-item>
            </mfp-side-nav>
        `);
        await el.updateComplete;
        const header = el.shadowRoot!.querySelector('.header');
        const footer = el.shadowRoot!.querySelector('.footer');
        expect(header?.hasAttribute('data-empty')).to.equal(true);
        expect(footer?.hasAttribute('data-empty')).to.equal(true);
    });
});

describe('nav landmarks', () => {
    it('renders one navigation landmark, named "Main" by default', async () => {
        const el = await fixture<MfpNavBar>(html`
            <mfp-nav-bar><mfp-nav-item href="/">Home</mfp-nav-item></mfp-nav-bar>
        `);
        const landmarks = el.shadowRoot!.querySelectorAll('nav, [role="navigation"]');
        expect(landmarks.length).to.equal(1);
        expect(landmarks[0]!.getAttribute('aria-label')).to.equal('Main');
    });

    it('names the landmark from label', async () => {
        const el = await fixture<MfpNavBar>(html`
            <mfp-nav-bar label="Account"><mfp-nav-item href="/">Home</mfp-nav-item></mfp-nav-bar>
        `);
        expect(el.shadowRoot!.querySelector('nav')!.getAttribute('aria-label')).to.equal('Account');
        el.label = 'Settings';
        await el.updateComplete;
        expect(el.shadowRoot!.querySelector('nav')!.getAttribute('aria-label')).to.equal(
            'Settings',
        );
    });
});

describe('nav accessibility', () => {
    it('passes axe for a nav bar with an active item', async () => {
        const el = await fixture<MfpNavBar>(html`
            <mfp-nav-bar>
                <mfp-nav-item href="/" active>Home</mfp-nav-item>
                <mfp-nav-item href="/about">About</mfp-nav-item>
                <mfp-nav-item disabled>Soon</mfp-nav-item>
            </mfp-nav-bar>
        `);
        await expect(el).to.be.accessible();
    });

    it('passes axe for a side nav', async () => {
        const el = await fixture<MfpSideNav>(html`
            <mfp-side-nav>
                <mfp-nav-item href="/" active>Home</mfp-nav-item>
                <mfp-nav-item href="/settings">Settings</mfp-nav-item>
            </mfp-side-nav>
        `);
        await expect(el).to.be.accessible();
    });
});

describe('brand variant colors', () => {
    for (const tag of ['mfp-nav-bar', 'mfp-side-nav'] as const) {
        it(`${tag} gives items and the focus ring the bar's fg color`, async () => {
            const wrapper = await fixture<HTMLDivElement>(
                tag === 'mfp-nav-bar'
                    ? html`<div style="--color-brand-primary-fg: rgb(1, 2, 3)">
                          <mfp-nav-bar variant="brand"
                              ><mfp-nav-item href="/a">A</mfp-nav-item></mfp-nav-bar
                          >
                      </div>`
                    : html`<div style="--color-brand-primary-fg: rgb(1, 2, 3)">
                          <mfp-side-nav variant="brand"
                              ><mfp-nav-item href="/a">A</mfp-nav-item></mfp-side-nav
                          >
                      </div>`,
            );
            const item = wrapper.querySelector<MfpNavItem>('mfp-nav-item')!;
            await item.updateComplete;
            const link = item.shadowRoot!.querySelector('a')!;
            expect(getComputedStyle(link).color).to.equal('rgb(1, 2, 3)');
            expect(getComputedStyle(item).getPropertyValue('--focus-ring-color').trim()).to.equal(
                'rgb(1, 2, 3)',
            );
        });
    }
});

describe('<mfp-side-nav> drawer below the breakpoint', () => {
    /** A breakpoint far above any test viewport forces the collapsed layout. */
    const ALWAYS = 100000;

    async function setup(breakpoint = ALWAYS) {
        const el = await fixture<MfpSideNav>(html`
            <mfp-side-nav breakpoint=${breakpoint}>
                <a slot="header" href="#">Acme</a>
                <mfp-nav-item href="#dash" active>Dashboard</mfp-nav-item>
                <mfp-nav-item href="#team">Team</mfp-nav-item>
            </mfp-side-nav>
        `);
        await el.updateComplete;
        const toggle = () => el.shadowRoot!.querySelector<HTMLButtonElement>('.toggle');
        const drawer = () => el.shadowRoot!.querySelector<HTMLDialogElement>('.drawer');
        return { el, toggle, drawer };
    }

    it('renders as a normal panel above the breakpoint', async () => {
        const { el, toggle, drawer } = await setup(0);
        expect(el.hasAttribute('data-collapsed')).to.equal(false);
        expect(toggle()).to.equal(null);
        expect(drawer()).to.equal(null);
        // 240px plus the 1px right border (content-box), as before this change.
        expect(el.getBoundingClientRect().width).to.be.closeTo(241, 1);
    });

    it('collapses to a menu button and takes no panel width', async () => {
        const { el, toggle, drawer } = await setup();
        expect(el.hasAttribute('data-collapsed')).to.equal(true);
        expect(toggle()!.getAttribute('aria-expanded')).to.equal('false');
        expect(drawer()!.open).to.equal(false);
        expect(toggle()!.getBoundingClientRect().width).to.be.below(80);
    });

    it('the menu button opens the drawer as a modal dialog', async () => {
        const { el, toggle, drawer } = await setup();
        toggle()!.click();
        await el.updateComplete;
        expect(el.open).to.equal(true);
        expect(drawer()!.open).to.equal(true);
        expect(drawer()!.matches(':modal')).to.equal(true);
        expect(toggle()!.getAttribute('aria-expanded')).to.equal('true');
        const item = el.querySelector('mfp-nav-item')!;
        expect(item.getBoundingClientRect().width, 'items are visible').to.be.above(0);
    });

    it('Escape closes it, fires close and returns focus to the button', async () => {
        const { el, toggle } = await setup();
        toggle()!.focus();
        el.show();
        await el.updateComplete;
        const closed = oneEvent(el, 'close');
        await sendKeys({ press: 'Escape' });
        await closed;
        await el.updateComplete;
        expect(el.open).to.equal(false);
        expectFocused(toggle(), el.shadowRoot!);
    });

    it('choosing an item closes it', async () => {
        const { el, drawer } = await setup();
        el.show();
        await el.updateComplete;
        const closed = oneEvent(el, 'close');
        el.querySelectorAll('mfp-nav-item')[1]!.click();
        await closed;
        expect(drawer()!.open).to.equal(false);
    });

    it('show() does nothing above the breakpoint', async () => {
        const { el } = await setup(0);
        el.show();
        await el.updateComplete;
        expect(el.open).to.equal(false);
    });

    it('changing the breakpoint switches layouts and closes the drawer', async () => {
        const { el, drawer } = await setup();
        el.show();
        await el.updateComplete;
        el.breakpoint = 0;
        await el.updateComplete;
        await el.updateComplete;
        expect(el.hasAttribute('data-collapsed')).to.equal(false);
        expect(el.open).to.equal(false);
        expect(drawer()).to.equal(null);
    });

    it('passes axe when collapsed and when the drawer is open', async () => {
        const { el } = await setup();
        await expect(el).to.be.accessible();
        el.show();
        await el.updateComplete;
        await expect(el).to.be.accessible();
    });
});

describe('nav built-in strings', () => {
    it('names the nav bar menu button from open-menu-label and close-menu-label', async () => {
        const el = await fixture<MfpNavBar>(html`
            <mfp-nav-bar open-menu-label="Ouvrir le menu" close-menu-label="Fermer le menu">
                <mfp-nav-item href="/a">A</mfp-nav-item>
            </mfp-nav-bar>
        `);
        await el.updateComplete;
        const toggle = el.shadowRoot!.querySelector<HTMLButtonElement>('.menu-toggle')!;
        expect(toggle.getAttribute('aria-label')).to.equal('Ouvrir le menu');

        el.menuOpen = true;
        await el.updateComplete;
        expect(toggle.getAttribute('aria-label')).to.equal('Fermer le menu');
    });

    it('keeps the English side nav names by default', async () => {
        const el = await fixture<MfpSideNav>(html`
            <mfp-side-nav breakpoint="100000">
                <mfp-nav-item href="/a">A</mfp-nav-item>
            </mfp-side-nav>
        `);
        await el.updateComplete;
        const root = el.shadowRoot!;
        expect(root.querySelector('nav')!.getAttribute('aria-label')).to.equal('Side navigation');
        expect(root.querySelector('.toggle')!.getAttribute('aria-label')).to.equal(
            'Open navigation',
        );
        expect(root.querySelector('.drawer')!.getAttribute('aria-label')).to.equal('Navigation');
    });

    it('names the side nav landmark, menu button and drawer from attributes', async () => {
        const el = await fixture<MfpSideNav>(html`
            <mfp-side-nav
                breakpoint="100000"
                label="Navigation latérale"
                menu-label="Ouvrir la navigation"
                drawer-label="Navigation principale"
            >
                <mfp-nav-item href="/a">A</mfp-nav-item>
            </mfp-side-nav>
        `);
        await el.updateComplete;
        const root = el.shadowRoot!;
        expect(root.querySelector('nav')!.getAttribute('aria-label')).to.equal(
            'Navigation latérale',
        );
        expect(root.querySelector('.toggle')!.getAttribute('aria-label')).to.equal(
            'Ouvrir la navigation',
        );
        expect(root.querySelector('.drawer')!.getAttribute('aria-label')).to.equal(
            'Navigation principale',
        );
    });
});
