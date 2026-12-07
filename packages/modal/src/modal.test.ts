import { expect, fixture, html, oneEvent } from '@open-wc/testing';
import { resetMouse, sendKeys, sendMouse } from '@web/test-runner-commands';
import './modal.js';
import type { MfpModal } from './modal.js';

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

describe('<mfp-modal>', () => {
    it('renders closed by default', async () => {
        const el = await fixture<MfpModal>(html`<mfp-modal>Hello</mfp-modal>`);
        expect(el.open).to.equal(false);
        expect(el.shadowRoot?.querySelector('dialog')?.open).to.equal(false);
    });

    it('the inner dialog is not visible when closed', async () => {
        // Regression: an earlier version applied `display: flex` to the
        // bare `dialog` selector, overriding the UA rule
        // `dialog:not([open]) { display: none }`, so the modal rendered
        // visible in normal flow at mount. Lock that down here.
        const el = await fixture<MfpModal>(html`<mfp-modal>Hello</mfp-modal>`);
        const dialog = el.shadowRoot!.querySelector('dialog')!;
        expect(getComputedStyle(dialog).display).to.equal('none');
    });

    it('opens via show()', async () => {
        const el = await fixture<MfpModal>(html`<mfp-modal>Hello</mfp-modal>`);
        el.show();
        await el.updateComplete;
        expect(el.open).to.equal(true);
        expect(el.shadowRoot?.querySelector('dialog')?.open).to.equal(true);
    });

    it('closes via close() and fires close event', async () => {
        const el = await fixture<MfpModal>(html`<mfp-modal>Hello</mfp-modal>`);
        el.show();
        await el.updateComplete;
        // Confirm the native dialog actually opened before we test the close path
        const dialog = el.shadowRoot!.querySelector('dialog')!;
        expect(dialog.open).to.equal(true);

        // Wait for the close event explicitly rather than guessing at timing
        const closePromise = new Promise<void>((resolve) =>
            el.addEventListener('close', () => resolve(), { once: true }),
        );
        el.close();
        await closePromise;
        expect(el.open).to.equal(false);
    });

    it('reflects the open attribute', async () => {
        const el = await fixture<MfpModal>(html`<mfp-modal>Hello</mfp-modal>`);
        el.open = true;
        await el.updateComplete;
        expect(el.hasAttribute('open')).to.equal(true);
    });

    it('renders the close button by default', async () => {
        const el = await fixture<MfpModal>(html`<mfp-modal>Hello</mfp-modal>`);
        expect(el.shadowRoot?.querySelector('.close')).to.exist;
    });

    it('hides the close button when no-close-button is set', async () => {
        const el = await fixture<MfpModal>(html`<mfp-modal no-close-button>Hello</mfp-modal>`);
        expect(el.shadowRoot?.querySelector('.close')).to.equal(null);
    });
});

describe('<mfp-modal> keyboard', () => {
    /** A trigger button before the modal and another after it, outside the dialog. */
    async function setup() {
        const wrapper = await fixture<HTMLDivElement>(html`
            <div>
                <button id="trigger">Open</button>
                <mfp-modal>
                    <h2 slot="header">Delete file?</h2>
                    <p>This can't be undone.</p>
                    <button slot="footer" id="cancel">Cancel</button>
                    <button slot="footer" id="confirm">Delete</button>
                </mfp-modal>
                <button id="outside">Outside</button>
            </div>
        `);
        const el = wrapper.querySelector<MfpModal>('mfp-modal')!;
        const trigger = wrapper.querySelector<HTMLButtonElement>('#trigger')!;
        trigger.addEventListener('click', () => el.show());
        return { wrapper, el, trigger };
    }

    /** Open the modal the way a keyboard user does: focus the trigger, press Enter. */
    async function openWithKeyboard(el: MfpModal, trigger: HTMLButtonElement) {
        trigger.focus();
        await sendKeys({ press: 'Enter' });
        await el.updateComplete;
        await settled(el);
    }

    function focusIsInside(el: MfpModal): boolean {
        const active = document.activeElement;
        return active === el || el.contains(active);
    }

    it('moves focus inside the dialog when it opens', async () => {
        const { el, trigger } = await setup();
        await openWithKeyboard(el, trigger);
        expect(el.open).to.equal(true);
        expect(focusIsInside(el)).to.equal(true);
    });

    /*
     * Firefox wraps Tab from the last control back to the first. Chromium and
     * WebKit let it leave the page for the browser's own UI, so a keyboard user
     * is never trapped. What holds in all three: page content behind the
     * dialog is inert and never takes focus.
     */
    it('never lets Tab reach page content behind the dialog', async () => {
        const { wrapper, el, trigger } = await setup();
        await openWithKeyboard(el, trigger);
        const outside = wrapper.querySelector<HTMLButtonElement>('#outside')!;
        for (let i = 0; i < 6; i++) {
            await sendKeys({ press: 'Tab' });
            const active = document.activeElement;
            expect(active === outside, `Tab ${i + 1} reached ${nameOf(active)}`).to.equal(false);
            expect(active === trigger, `Tab ${i + 1} reached ${nameOf(active)}`).to.equal(false);
            expect(focusIsInside(el) || active === document.body, `after Tab ${i + 1}`).to.equal(
                true,
            );
        }
    });

    it('Escape fires cancel and closes the dialog', async () => {
        const { el, trigger } = await setup();
        await openWithKeyboard(el, trigger);
        const cancel = oneEvent(el, 'cancel');
        const closed = oneEvent(el, 'close');
        await sendKeys({ press: 'Escape' });
        await cancel;
        await closed;
        expect(el.open).to.equal(false);
    });

    it('returns focus to the trigger after Escape closes it', async () => {
        const { el, trigger } = await setup();
        await openWithKeyboard(el, trigger);
        const closed = oneEvent(el, 'close');
        await sendKeys({ press: 'Escape' });
        await closed;
        await el.updateComplete;
        expectFocused(trigger);
    });
});

describe('<mfp-modal> closing', () => {
    afterEach(async () => {
        await resetMouse();
    });

    async function openModal(dismissible = true) {
        const el = await fixture<MfpModal>(html`
            <mfp-modal .dismissible=${dismissible}>
                <h2 slot="header">Delete file?</h2>
                <p id="body-text">This can't be undone.</p>
            </mfp-modal>
        `);
        el.show();
        await el.updateComplete;
        await settled(el);
        let cancels = 0;
        el.addEventListener('cancel', () => cancels++);
        return { el, cancelCount: () => cancels };
    }

    /** A point on the backdrop: the top-left corner of the viewport, outside the dialog box. */
    const BACKDROP: [number, number] = [5, 5];

    function centerOf(node: Element): [number, number] {
        const r = node.getBoundingClientRect();
        return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)];
    }

    /** Give a close event, if any, time to fire. */
    const nextTask = () => new Promise((resolve) => setTimeout(resolve, 50));

    it('a click on the backdrop closes it', async () => {
        const { el } = await openModal();
        const closed = oneEvent(el, 'close');
        await sendMouse({ type: 'click', position: BACKDROP });
        await nextTask();
        expect(el.open).to.equal(false);
        await closed;
        expect(el.open).to.equal(false);
    });

    it('a drag that starts inside and ends on the backdrop does not close it', async () => {
        const { el } = await openModal();
        await sendMouse({ type: 'move', position: centerOf(el.querySelector('#body-text')!) });
        await sendMouse({ type: 'down' });
        await sendMouse({ type: 'move', position: BACKDROP });
        await sendMouse({ type: 'up' });
        await nextTask();
        expect(el.open, 'still open').to.equal(true);
    });

    describe('with dismissible set to false', () => {
        it('a click on the backdrop does not close it', async () => {
            const { el } = await openModal(false);
            await sendMouse({ type: 'click', position: BACKDROP });
            await nextTask();
            expect(el.open).to.equal(true);
        });

        it('Escape, pressed twice, does not close it or fire cancel', async () => {
            const { el, cancelCount } = await openModal(false);
            await sendKeys({ press: 'Escape' });
            await nextTask();
            await sendKeys({ press: 'Escape' });
            await nextTask();
            expect(el.open, 'still open').to.equal(true);
            expect(el.shadowRoot!.querySelector('dialog')!.open, 'native dialog open').to.equal(
                true,
            );
            expect(cancelCount()).to.equal(0);
        });

        it('the close button still closes it', async () => {
            const { el } = await openModal(false);
            const closed = oneEvent(el, 'close');
            el.shadowRoot!.querySelector<HTMLButtonElement>('.close')!.click();
            await closed;
            expect(el.open).to.equal(false);
        });
    });
});

describe('<mfp-modal> accessible name', () => {
    it('names the dialog with label', async () => {
        const el = await fixture<MfpModal>(html`
            <mfp-modal label="Delete file?"><p>This can't be undone.</p></mfp-modal>
        `);
        const dialog = el.shadowRoot!.querySelector('dialog')!;
        expect(dialog.getAttribute('aria-label')).to.equal('Delete file?');
        expect(dialog.hasAttribute('aria-labelledby')).to.equal(false);
    });

    it('points aria-labelledby at the header wrapper without a label', async () => {
        const el = await fixture<MfpModal>(html`
            <mfp-modal><h2 slot="header">Delete file?</h2></mfp-modal>
        `);
        const dialog = el.shadowRoot!.querySelector('dialog')!;
        const id = dialog.getAttribute('aria-labelledby') ?? '';
        const target = el.shadowRoot!.getElementById(id);
        expect(target !== null, `element #${id} in the shadow root`).to.equal(true);
        expect(target!.querySelector('slot[name="header"]') !== null).to.equal(true);
        expect(dialog.hasAttribute('aria-label')).to.equal(false);
    });
});

describe('<mfp-modal> accessibility', () => {
    it('passes axe when open', async () => {
        const el = await fixture<MfpModal>(html`
            <mfp-modal>
                <h2 slot="header">Delete file?</h2>
                <p>This can't be undone.</p>
            </mfp-modal>
        `);
        el.show();
        await el.updateComplete;
        await settled(el);
        await expect(el).to.be.accessible();
    });
});

describe('<mfp-modal> dismissible attribute', () => {
    afterEach(async () => {
        await resetMouse();
    });

    it('dismissible="false" in markup turns it off', async () => {
        const el = await fixture<MfpModal>(html`<mfp-modal dismissible="false">x</mfp-modal>`);
        expect(el.dismissible).to.equal(false);
    });

    it('defaults to true without the attribute, and with any other value', async () => {
        const bare = await fixture<MfpModal>(html`<mfp-modal>x</mfp-modal>`);
        const empty = await fixture<MfpModal>(html`<mfp-modal dismissible>x</mfp-modal>`);
        const truthy = await fixture<MfpModal>(html`<mfp-modal dismissible="true">x</mfp-modal>`);
        expect([bare.dismissible, empty.dismissible, truthy.dismissible]).to.deep.equal([
            true,
            true,
            true,
        ]);
    });

    it('removing dismissible="false" turns it back on', async () => {
        const el = await fixture<MfpModal>(html`<mfp-modal dismissible="false">x</mfp-modal>`);
        el.removeAttribute('dismissible');
        await el.updateComplete;
        expect(el.dismissible).to.equal(true);
    });

    it('a backdrop click does not close a modal marked dismissible="false"', async () => {
        const el = await fixture<MfpModal>(html`
            <mfp-modal dismissible="false"><p>Body</p></mfp-modal>
        `);
        el.show();
        await el.updateComplete;
        await settled(el);
        await sendMouse({ type: 'click', position: [5, 5] });
        await new Promise((resolve) => setTimeout(resolve, 50));
        expect(el.open).to.equal(true);
    });
});

describe('<mfp-modal> built-in strings', () => {
    const closeLabel = (el: MfpModal) =>
        el.shadowRoot!.querySelector('.close')!.getAttribute('aria-label');

    it('names the close button "Close" by default', async () => {
        const el = await fixture<MfpModal>(html`<mfp-modal>Hello</mfp-modal>`);
        expect(closeLabel(el)).to.equal('Close');
    });

    it('names the close button from close-label', async () => {
        const el = await fixture<MfpModal>(
            html`<mfp-modal close-label="Fermer">Bonjour</mfp-modal>`,
        );
        expect(closeLabel(el)).to.equal('Fermer');
    });
});
