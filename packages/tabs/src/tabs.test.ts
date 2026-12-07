import { expect, fixture, html } from '@open-wc/testing';
import { sendKeys } from '@web/test-runner-commands';
import './tabs.js';
import type { MfpTab, MfpTabPanel, MfpTabs } from './tabs.js';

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

/** Let entrance animations and transitions finish so axe measures final colors. */
async function settled(el: Element): Promise<void> {
    const animations = [...document.getAnimations(), ...(el.shadowRoot?.getAnimations() ?? [])];
    await Promise.all(animations.map((a) => a.finished.catch(() => undefined)));
}

describe('<mfp-tabs>', () => {
    async function setup() {
        return fixture<MfpTabs>(html`
            <mfp-tabs>
                <mfp-tab slot="tab" value="a">A</mfp-tab>
                <mfp-tab slot="tab" value="b">B</mfp-tab>
                <mfp-tab slot="tab" value="c">C</mfp-tab>
                <mfp-tab-panel value="a">Panel A</mfp-tab-panel>
                <mfp-tab-panel value="b">Panel B</mfp-tab-panel>
                <mfp-tab-panel value="c">Panel C</mfp-tab-panel>
            </mfp-tabs>
        `);
    }

    it('selects the first tab by default', async () => {
        const el = await setup();
        await el.updateComplete;
        expect(el.value).to.equal('a');
        const tabs = el.querySelectorAll<MfpTab>('mfp-tab');
        expect(tabs[0]!.selected).to.equal(true);
        expect(tabs[1]!.selected).to.equal(false);
    });

    it('shows only the matching panel', async () => {
        const el = await setup();
        await el.updateComplete;
        const panels = el.querySelectorAll<MfpTabPanel>('mfp-tab-panel');
        expect(panels[0]!.hidden).to.equal(false);
        expect(panels[1]!.hidden).to.equal(true);
        expect(panels[2]!.hidden).to.equal(true);
    });

    it('clicking a tab selects it and shows its panel', async () => {
        const el = await setup();
        await el.updateComplete;
        const tabs = el.querySelectorAll<MfpTab>('mfp-tab');
        tabs[1]!.click();
        await el.updateComplete;
        expect(el.value).to.equal('b');
        const panels = el.querySelectorAll<MfpTabPanel>('mfp-tab-panel');
        expect(panels[1]!.hidden).to.equal(false);
        expect(panels[0]!.hidden).to.equal(true);
    });

    it('sets proper ARIA roles and attributes', async () => {
        const el = await setup();
        await el.updateComplete;
        const tabs = el.querySelectorAll<MfpTab>('mfp-tab');
        expect(tabs[0]!.getAttribute('role')).to.equal('tab');
        expect(tabs[0]!.getAttribute('aria-selected')).to.equal('true');
        expect(tabs[1]!.getAttribute('aria-selected')).to.equal('false');
        const panels = el.querySelectorAll<MfpTabPanel>('mfp-tab-panel');
        expect(panels[0]!.getAttribute('role')).to.equal('tabpanel');
        expect(panels[0]!.getAttribute('aria-labelledby')).to.equal(tabs[0]!.id);
    });
});

describe('<mfp-tabs> keyboard', () => {
    async function setup() {
        const wrapper = await fixture<HTMLDivElement>(html`
            <div>
                <button id="before">Before</button>
                <mfp-tabs value="b">
                    <mfp-tab slot="tab" value="a">A</mfp-tab>
                    <mfp-tab slot="tab" value="b">B</mfp-tab>
                    <mfp-tab slot="tab" value="c">C</mfp-tab>
                    <mfp-tab-panel value="a">Panel A</mfp-tab-panel>
                    <mfp-tab-panel value="b">Panel B</mfp-tab-panel>
                    <mfp-tab-panel value="c">Panel C</mfp-tab-panel>
                </mfp-tabs>
            </div>
        `);
        const el = wrapper.querySelector<MfpTabs>('mfp-tabs')!;
        await el.updateComplete;
        const tabs = [...el.querySelectorAll<MfpTab>('mfp-tab')];
        return { wrapper, el, tabs };
    }

    /** Focus the selected tab with a real Tab press from the button before it. */
    async function tabIn(wrapper: HTMLElement) {
        wrapper.querySelector<HTMLButtonElement>('#before')!.focus();
        await sendKeys({ press: 'Tab' });
    }

    function tabStops(tabs: MfpTab[]) {
        return tabs.filter((t) => t.getAttribute('tabindex') === '0').map((t) => t.value);
    }

    it('Tab into the tab list lands on the selected tab', async () => {
        const { wrapper, tabs } = await setup();
        await tabIn(wrapper);
        expectFocused(tabs[1]);
    });

    it('ArrowRight selects and focuses the next tab', async () => {
        const { wrapper, el, tabs } = await setup();
        await tabIn(wrapper);
        await sendKeys({ press: 'ArrowRight' });
        await el.updateComplete;
        expect(el.value).to.equal('c');
        expectFocused(tabs[2]);
        expect(tabs[2]!.getAttribute('aria-selected')).to.equal('true');
        expect(tabs[1]!.getAttribute('aria-selected')).to.equal('false');
    });

    it('ArrowRight wraps from the last tab to the first', async () => {
        const { wrapper, el, tabs } = await setup();
        await tabIn(wrapper);
        await sendKeys({ press: 'ArrowRight' });
        await sendKeys({ press: 'ArrowRight' });
        await el.updateComplete;
        expect(el.value).to.equal('a');
        expectFocused(tabs[0]);
    });

    it('ArrowLeft wraps from the first tab to the last', async () => {
        const { wrapper, el, tabs } = await setup();
        await tabIn(wrapper);
        await sendKeys({ press: 'ArrowLeft' });
        await sendKeys({ press: 'ArrowLeft' });
        await el.updateComplete;
        expect(el.value).to.equal('c');
        expectFocused(tabs[2]);
    });

    it('Home and End jump to the first and last tab', async () => {
        const { wrapper, el, tabs } = await setup();
        await tabIn(wrapper);
        await sendKeys({ press: 'Home' });
        await el.updateComplete;
        expect(el.value).to.equal('a');
        expectFocused(tabs[0]);
        await sendKeys({ press: 'End' });
        await el.updateComplete;
        expect(el.value).to.equal('c');
        expectFocused(tabs[2]);
    });

    it('keeps exactly one tab in the Tab order, the selected one', async () => {
        const { wrapper, el, tabs } = await setup();
        expect(tabStops(tabs)).to.deep.equal(['b']);
        await tabIn(wrapper);
        await sendKeys({ press: 'ArrowRight' });
        await el.updateComplete;
        expect(tabStops(tabs)).to.deep.equal(['c']);
    });
});

describe('<mfp-tabs> keyboard selection and disabled tabs', () => {
    async function setup(
        markup = html`
            <div>
                <button id="before">Before</button>
                <mfp-tabs value="a">
                    <mfp-tab slot="tab" value="a">A</mfp-tab>
                    <mfp-tab slot="tab" value="b" disabled>B</mfp-tab>
                    <mfp-tab slot="tab" value="c">C</mfp-tab>
                    <mfp-tab slot="tab" value="d" disabled>D</mfp-tab>
                    <mfp-tab-panel value="a">Panel A</mfp-tab-panel>
                    <mfp-tab-panel value="b">Panel B</mfp-tab-panel>
                    <mfp-tab-panel value="c">Panel C</mfp-tab-panel>
                    <mfp-tab-panel value="d">Panel D</mfp-tab-panel>
                </mfp-tabs>
            </div>
        `,
    ) {
        const wrapper = await fixture<HTMLDivElement>(markup);
        const el = wrapper.querySelector<MfpTabs>('mfp-tabs')!;
        await el.updateComplete;
        const tabs = [...el.querySelectorAll<MfpTab>('mfp-tab')];
        const changes: string[] = [];
        el.addEventListener('change', (e) =>
            changes.push((e as CustomEvent<{ value: string }>).detail.value),
        );
        wrapper.querySelector<HTMLButtonElement>('#before')!.focus();
        await sendKeys({ press: 'Tab' });
        return { el, tabs, changes };
    }

    it('fires change with the new value when an arrow key selects a tab', async () => {
        const { el, changes } = await setup();
        await sendKeys({ press: 'ArrowRight' });
        await el.updateComplete;
        expect(changes).to.deep.equal(['c']);
    });

    it('fires change for Home and End', async () => {
        const { el, changes } = await setup();
        await sendKeys({ press: 'End' });
        await el.updateComplete;
        await sendKeys({ press: 'Home' });
        await el.updateComplete;
        expect(changes).to.deep.equal(['c', 'a']);
    });

    it('arrow keys skip disabled tabs, including across the wrap', async () => {
        const { el, tabs } = await setup();
        await sendKeys({ press: 'ArrowRight' });
        await el.updateComplete;
        expect(el.value).to.equal('c');
        expectFocused(tabs[2]);
        await sendKeys({ press: 'ArrowRight' });
        await el.updateComplete;
        expect(el.value).to.equal('a');
        expectFocused(tabs[0]);
        await sendKeys({ press: 'ArrowLeft' });
        await el.updateComplete;
        expect(el.value).to.equal('c');
        expectFocused(tabs[2]);
    });

    it('End lands on the last enabled tab', async () => {
        const { el, tabs } = await setup();
        await sendKeys({ press: 'End' });
        await el.updateComplete;
        expect(el.value).to.equal('c');
        expectFocused(tabs[2]);
    });

    it('selects the first enabled tab by default', async () => {
        const el = await fixture<MfpTabs>(html`
            <mfp-tabs>
                <mfp-tab slot="tab" value="a" disabled>A</mfp-tab>
                <mfp-tab slot="tab" value="b">B</mfp-tab>
                <mfp-tab-panel value="a">Panel A</mfp-tab-panel>
                <mfp-tab-panel value="b">Panel B</mfp-tab-panel>
            </mfp-tabs>
        `);
        await el.updateComplete;
        expect(el.value).to.equal('b');
        const tabs = el.querySelectorAll<MfpTab>('mfp-tab');
        expect(tabs[1]!.getAttribute('tabindex')).to.equal('0');
    });
});

describe('<mfp-tabs> dynamic children', () => {
    async function setup() {
        const el = await fixture<MfpTabs>(html`
            <mfp-tabs>
                <mfp-tab slot="tab" value="a">A</mfp-tab>
                <mfp-tab slot="tab" value="b">B</mfp-tab>
                <mfp-tab-panel value="a">Panel A</mfp-tab-panel>
                <mfp-tab-panel value="b">Panel B</mfp-tab-panel>
            </mfp-tabs>
        `);
        await el.updateComplete;
        return el;
    }

    /** Wait for slotchange to run and the update it requests to finish. */
    async function afterSlotChange(el: MfpTabs) {
        await new Promise((resolve) => setTimeout(resolve));
        await el.updateComplete;
    }

    it('gives a tab and panel added later their roles and ids', async () => {
        const el = await setup();
        const tab = document.createElement('mfp-tab');
        tab.slot = 'tab';
        tab.value = 'c';
        tab.textContent = 'C';
        const panel = document.createElement('mfp-tab-panel');
        panel.value = 'c';
        panel.textContent = 'Panel C';
        el.append(tab, panel);
        await afterSlotChange(el);
        expect(tab.getAttribute('role')).to.equal('tab');
        expect(tab.getAttribute('aria-selected')).to.equal('false');
        expect(tab.getAttribute('tabindex')).to.equal('-1');
        expect(tab.id).to.not.equal('');
        expect(panel.getAttribute('role')).to.equal('tabpanel');
        expect(panel.getAttribute('aria-labelledby')).to.equal(tab.id);
        expect(tab.getAttribute('aria-controls')).to.equal(panel.id);
        expect(panel.hidden).to.equal(true);
    });

    it('selects the first tab when tabs arrive after the element renders', async () => {
        const el = await fixture<MfpTabs>(html`<mfp-tabs></mfp-tabs>`);
        const tab = document.createElement('mfp-tab');
        tab.slot = 'tab';
        tab.value = 'a';
        const panel = document.createElement('mfp-tab-panel');
        panel.value = 'a';
        el.append(tab, panel);
        await afterSlotChange(el);
        expect(el.value).to.equal('a');
        expect(tab.getAttribute('tabindex')).to.equal('0');
        expect(panel.hidden).to.equal(false);
    });

    it('keeps one tab in the Tab order when the selected tab is removed', async () => {
        const el = await setup();
        el.querySelector('mfp-tab[value="a"]')!.remove();
        await afterSlotChange(el);
        const remaining = [...el.querySelectorAll<MfpTab>('mfp-tab')];
        expect(remaining.map((t) => t.getAttribute('tabindex'))).to.deep.equal(['0']);
        expect(el.value).to.equal('b');
        expect(el.querySelector<MfpTabPanel>('mfp-tab-panel[value="b"]')!.hidden).to.equal(false);
    });

    it('does not schedule an update after an update completed', async () => {
        // Lit dev mode warns once per message per page; forget earlier
        // warnings so this test sees a fresh one.
        const issued = (globalThis as { litIssuedWarnings?: Set<string> }).litIssuedWarnings;
        issued?.forEach((w) => {
            if (w.includes('mfp-tabs scheduled an update')) issued.delete(w);
        });
        const warnings: string[] = [];
        const original = console.warn;
        console.warn = (...args: unknown[]) => {
            warnings.push(args.map(String).join(' '));
        };
        try {
            const el = await setup();
            await afterSlotChange(el);
        } finally {
            console.warn = original;
        }
        expect(warnings.filter((w) => w.includes('mfp-tabs scheduled an update'))).to.deep.equal(
            [],
        );
    });
});

describe('<mfp-tabs> accessibility', () => {
    it('marks a tab aria-disabled while it is disabled', async () => {
        const el = await fixture<MfpTabs>(html`
            <mfp-tabs>
                <mfp-tab value="a">A</mfp-tab>
                <mfp-tab value="b" disabled>B</mfp-tab>
                <mfp-tab-panel value="a">a</mfp-tab-panel>
                <mfp-tab-panel value="b">b</mfp-tab-panel>
            </mfp-tabs>
        `);
        const tab = el.querySelector<MfpTab>('mfp-tab[value="b"]')!;
        await tab.updateComplete;
        expect(tab.getAttribute('aria-disabled')).to.equal('true');
        tab.disabled = false;
        await tab.updateComplete;
        expect(tab.hasAttribute('aria-disabled')).to.equal(false);
    });

    it('passes axe with a selected tab and its panel', async () => {
        const el = await fixture<MfpTabs>(html`
            <mfp-tabs value="b">
                <mfp-tab value="a">Overview</mfp-tab>
                <mfp-tab value="b">Specs</mfp-tab>
                <mfp-tab value="c" disabled>Reviews</mfp-tab>
                <mfp-tab-panel value="a">Overview text</mfp-tab-panel>
                <mfp-tab-panel value="b">Specs text</mfp-tab-panel>
                <mfp-tab-panel value="c">Reviews text</mfp-tab-panel>
            </mfp-tabs>
        `);
        await el.updateComplete;
        await settled(el);
        await expect(el).to.be.accessible();
    });
});

describe('<mfp-tab> colors', () => {
    it('colors the selected tab with text-brand so dark mode can lighten it', async () => {
        const wrapper = await fixture<HTMLDivElement>(html`
            <div style="--color-text-brand: rgb(1, 2, 3); --color-brand-primary: rgb(9, 9, 9)">
                <mfp-tabs>
                    <mfp-tab slot="tab" value="a">A</mfp-tab>
                    <mfp-tab-panel value="a">Panel A</mfp-tab-panel>
                </mfp-tabs>
            </div>
        `);
        const tab = wrapper.querySelector<MfpTab>('mfp-tab')!;
        await tab.updateComplete;
        expect(getComputedStyle(tab).color).to.equal('rgb(1, 2, 3)');
        expect(getComputedStyle(tab).borderBottomColor).to.equal('rgb(1, 2, 3)');
    });
});
