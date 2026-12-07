import { expect, fixture, html, oneEvent } from '@open-wc/testing';
import { sendKeys } from '@web/test-runner-commands';
import './accordion.js';
import type { MfpAccordion, MfpAccordionItem } from './accordion.js';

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

describe('<mfp-accordion-item>', () => {
    it('renders closed by default', async () => {
        const el = await fixture<MfpAccordionItem>(html`
            <mfp-accordion-item label="One">body</mfp-accordion-item>
        `);
        await el.updateComplete;
        expect(el.open).to.equal(false);
        expect(el.shadowRoot?.querySelector('details')?.open).to.equal(false);
    });

    it('reflects open attribute', async () => {
        const el = await fixture<MfpAccordionItem>(html`
            <mfp-accordion-item label="One" open>body</mfp-accordion-item>
        `);
        await el.updateComplete;
        expect(el.hasAttribute('open')).to.equal(true);
        expect(el.shadowRoot?.querySelector('details')?.open).to.equal(true);
    });

    it('fires mfp-toggle event when opened by click', async () => {
        const el = await fixture<MfpAccordionItem>(html`
            <mfp-accordion-item label="One">body</mfp-accordion-item>
        `);
        await el.updateComplete;
        let eventOpen: boolean | undefined;
        el.addEventListener('mfp-toggle', (e) => {
            eventOpen = (e as CustomEvent<{ open: boolean }>).detail.open;
        });
        // Simulate user clicking the summary — sets details.open then fires toggle
        const details = el.shadowRoot!.querySelector('details')!;
        details.open = true;
        details.dispatchEvent(new Event('toggle'));
        await el.updateComplete;
        expect(el.open).to.equal(true);
        expect(eventOpen).to.equal(true);
    });

    it('renders label or slotted header', async () => {
        const labelOnly = await fixture<MfpAccordionItem>(html`
            <mfp-accordion-item label="Label">body</mfp-accordion-item>
        `);
        const summary = labelOnly.shadowRoot!.querySelector('summary')!;
        expect(summary.textContent).to.include('Label');
    });
});

describe('<mfp-accordion exclusive>', () => {
    it('does NOT close siblings when not exclusive', async () => {
        const el = await fixture<MfpAccordion>(html`
            <mfp-accordion>
                <mfp-accordion-item label="A" open>A</mfp-accordion-item>
                <mfp-accordion-item label="B">B</mfp-accordion-item>
            </mfp-accordion>
        `);
        await el.updateComplete;
        const items = el.querySelectorAll<MfpAccordionItem>('mfp-accordion-item');
        // Open B
        items[1]!.open = true;
        items[1]!.shadowRoot!.querySelector('details')!.open = true;
        items[1]!.shadowRoot!.querySelector('details')!.dispatchEvent(new Event('toggle'));
        await el.updateComplete;
        expect(items[0]!.open).to.equal(true);
        expect(items[1]!.open).to.equal(true);
    });

    it('closes sibling when one opens in exclusive mode', async () => {
        const el = await fixture<MfpAccordion>(html`
            <mfp-accordion exclusive>
                <mfp-accordion-item label="A" open>A</mfp-accordion-item>
                <mfp-accordion-item label="B">B</mfp-accordion-item>
                <mfp-accordion-item label="C">C</mfp-accordion-item>
            </mfp-accordion>
        `);
        await el.updateComplete;
        const items = el.querySelectorAll<MfpAccordionItem>('mfp-accordion-item');
        // Open B — should close A
        const bDetails = items[1]!.shadowRoot!.querySelector('details')!;
        bDetails.open = true;
        bDetails.dispatchEvent(new Event('toggle'));
        await items[0]!.updateComplete;
        await items[1]!.updateComplete;
        expect(items[0]!.open).to.equal(false);
        expect(items[1]!.open).to.equal(true);
        expect(items[2]!.open).to.equal(false);
    });

    it('closing an item does NOT ripple to siblings', async () => {
        const el = await fixture<MfpAccordion>(html`
            <mfp-accordion exclusive>
                <mfp-accordion-item label="A" open>A</mfp-accordion-item>
                <mfp-accordion-item label="B">B</mfp-accordion-item>
            </mfp-accordion>
        `);
        await el.updateComplete;
        const items = el.querySelectorAll<MfpAccordionItem>('mfp-accordion-item');
        // Close A — B should stay where it was
        const aDetails = items[0]!.shadowRoot!.querySelector('details')!;
        aDetails.open = false;
        aDetails.dispatchEvent(new Event('toggle'));
        await el.updateComplete;
        expect(items[0]!.open).to.equal(false);
        expect(items[1]!.open).to.equal(false);
    });
});

describe('<mfp-accordion-item> keyboard', () => {
    async function setup() {
        const wrapper = await fixture<HTMLDivElement>(html`
            <div>
                <button id="before">Before</button>
                <mfp-accordion-item label="Shipping">Ships in two days.</mfp-accordion-item>
            </div>
        `);
        const el = wrapper.querySelector<MfpAccordionItem>('mfp-accordion-item')!;
        await el.updateComplete;
        wrapper.querySelector<HTMLButtonElement>('#before')!.focus();
        await sendKeys({ press: 'Tab' });
        return el;
    }

    async function pressAndWaitForToggle(el: MfpAccordionItem, key: string) {
        const toggled = oneEvent(el, 'mfp-toggle');
        await sendKeys({ press: key });
        await toggled;
        await el.updateComplete;
    }

    it('Tab reaches the header', async () => {
        const el = await setup();
        const summary = el.shadowRoot!.querySelector('summary')!;
        expectFocused(summary, el.shadowRoot!);
    });

    it('Enter opens and closes the item', async () => {
        const el = await setup();
        const details = el.shadowRoot!.querySelector('details')!;
        await pressAndWaitForToggle(el, 'Enter');
        expect(el.open).to.equal(true);
        expect(details.open).to.equal(true);
        await pressAndWaitForToggle(el, 'Enter');
        expect(el.open).to.equal(false);
        expect(details.open).to.equal(false);
    });

    it('Space opens and closes the item', async () => {
        const el = await setup();
        const details = el.shadowRoot!.querySelector('details')!;
        await pressAndWaitForToggle(el, 'Space');
        expect(el.open).to.equal(true);
        expect(details.open).to.equal(true);
        await pressAndWaitForToggle(el, 'Space');
        expect(el.open).to.equal(false);
        expect(details.open).to.equal(false);
    });
});

describe('<mfp-accordion-item disabled>', () => {
    async function setup() {
        const wrapper = await fixture<HTMLDivElement>(html`
            <div>
                <button id="before">Before</button>
                <mfp-accordion-item label="Returns" disabled>30-day returns.</mfp-accordion-item>
                <button id="after">After</button>
            </div>
        `);
        const el = wrapper.querySelector<MfpAccordionItem>('mfp-accordion-item')!;
        await el.updateComplete;
        let toggles = 0;
        el.addEventListener('mfp-toggle', () => toggles++);
        return { wrapper, el, toggleCount: () => toggles };
    }

    /** Let a native toggle event, if any, fire. */
    const nextTask = () => new Promise((resolve) => setTimeout(resolve, 50));

    it('Tab skips the disabled header', async () => {
        const { wrapper } = await setup();
        wrapper.querySelector<HTMLButtonElement>('#before')!.focus();
        await sendKeys({ press: 'Tab' });
        expectFocused(wrapper.querySelector('#after'));
    });

    for (const key of ['Enter', 'Space']) {
        it(`${key} on the focused header does not open it`, async () => {
            const { el, toggleCount } = await setup();
            el.shadowRoot!.querySelector('summary')!.focus();
            await sendKeys({ press: key });
            await nextTask();
            expect(el.open).to.equal(false);
            expect(el.shadowRoot!.querySelector('details')!.open).to.equal(false);
            expect(toggleCount()).to.equal(0);
        });
    }

    it('a click on the header does not open it', async () => {
        const { el, toggleCount } = await setup();
        el.shadowRoot!.querySelector('summary')!.click();
        await nextTask();
        expect(el.open).to.equal(false);
        expect(toggleCount()).to.equal(0);
    });

    it('still opens when open is set from code', async () => {
        const { el } = await setup();
        el.open = true;
        await el.updateComplete;
        expect(el.shadowRoot!.querySelector('details')!.open).to.equal(true);
    });

    it('becomes operable again when re-enabled', async () => {
        const { el } = await setup();
        el.disabled = false;
        await el.updateComplete;
        const summary = el.shadowRoot!.querySelector('summary')!;
        expect(summary.hasAttribute('tabindex')).to.equal(false);
        summary.click();
        await nextTask();
        expect(el.open).to.equal(true);
    });
});

describe('<mfp-accordion> accessibility', () => {
    it('passes axe with items closed', async () => {
        const el = await fixture<MfpAccordion>(html`
            <mfp-accordion>
                <mfp-accordion-item label="Shipping">Ships in 2 days.</mfp-accordion-item>
                <mfp-accordion-item label="Returns">30-day returns.</mfp-accordion-item>
            </mfp-accordion>
        `);
        await expect(el).to.be.accessible();
    });

    it('passes axe with an item open and one disabled', async () => {
        const el = await fixture<MfpAccordion>(html`
            <mfp-accordion exclusive>
                <mfp-accordion-item label="Shipping" open>Ships in 2 days.</mfp-accordion-item>
                <mfp-accordion-item label="Returns" disabled>30-day returns.</mfp-accordion-item>
            </mfp-accordion>
        `);
        await expect(el).to.be.accessible();
    });
});
