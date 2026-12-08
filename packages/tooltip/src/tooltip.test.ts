import { expect, fixture, html } from '@open-wc/testing';
import { resetMouse, sendKeys, sendMouse } from '@web/test-runner-commands';
import './tooltip.js';
import type { MfpTooltip } from './tooltip.js';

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

/** Matches HIDE_DELAY_MS in tooltip.ts. */
const HIDE_DELAY_MS = 150;
/** Longer than the tooltip's hide delay. */
const AFTER_HIDE_DELAY_MS = 300;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe('<mfp-tooltip>', () => {
    it('wires aria-describedby on the first slotted child', async () => {
        const el = await fixture<MfpTooltip>(html`
            <mfp-tooltip content="hello"><button>Anchor</button></mfp-tooltip>
        `);
        const btn = el.querySelector('button')!;
        await el.updateComplete;
        expect(btn.getAttribute('aria-describedby')).to.match(/^mfp-tooltip-/);
    });

    it('shows on mouseenter and hides shortly after mouseleave', async () => {
        const el = await fixture<MfpTooltip>(html`
            <mfp-tooltip content="hi"><button>x</button></mfp-tooltip>
        `);
        const bubble = el.shadowRoot!.querySelector('.bubble')!;
        expect(bubble.getAttribute('data-visible')).to.equal('false');
        el.dispatchEvent(new Event('mouseenter'));
        await el.updateComplete;
        expect(bubble.getAttribute('data-visible')).to.equal('true');
        el.dispatchEvent(new Event('mouseleave'));
        await wait(AFTER_HIDE_DELAY_MS);
        await el.updateComplete;
        expect(bubble.getAttribute('data-visible')).to.equal('false');
    });

    it('hides on Escape key', async () => {
        const el = await fixture<MfpTooltip>(html`
            <mfp-tooltip content="hi"><button>x</button></mfp-tooltip>
        `);
        el.dispatchEvent(new Event('mouseenter'));
        await el.updateComplete;
        el.dispatchEvent(
            new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true }),
        );
        await el.updateComplete;
        expect(el.shadowRoot!.querySelector('.bubble')!.getAttribute('data-visible')).to.equal(
            'false',
        );
    });

    it('applies maxWidth as a number (treated as px)', async () => {
        const el = await fixture<MfpTooltip>(html`
            <mfp-tooltip content="hi" max-width="400"><button>x</button></mfp-tooltip>
        `);
        await el.updateComplete;
        const bubble = el.shadowRoot!.querySelector('.bubble') as HTMLElement;
        // Capped at the viewport width: the value is min(400px, ...).
        expect(bubble.style.maxWidth).to.include('400px');
    });

    it('applies maxWidth as a string (used verbatim for unit support)', async () => {
        const el = await fixture<MfpTooltip>(html`
            <mfp-tooltip content="hi" max-width="20rem"><button>x</button></mfp-tooltip>
        `);
        await el.updateComplete;
        const bubble = el.shadowRoot!.querySelector('.bubble') as HTMLElement;
        expect(bubble.style.maxWidth).to.include('20rem');
    });

    it('defaults maxWidth to 240px and minWidth to 80px', async () => {
        const el = await fixture<MfpTooltip>(html`
            <mfp-tooltip content="hi"><button>x</button></mfp-tooltip>
        `);
        await el.updateComplete;
        const bubble = el.shadowRoot!.querySelector('.bubble') as HTMLElement;
        expect(bubble.style.maxWidth).to.include('240px');
        expect(bubble.style.minWidth).to.equal('80px');
    });

    it('applies minWidth via attribute', async () => {
        const el = await fixture<MfpTooltip>(html`
            <mfp-tooltip content="hi" min-width="160"><button>x</button></mfp-tooltip>
        `);
        await el.updateComplete;
        const bubble = el.shadowRoot!.querySelector('.bubble') as HTMLElement;
        expect(bubble.style.minWidth).to.equal('160px');
    });

    it('grows long text to its maxWidth rather than the trigger width', async () => {
        const el = await fixture<MfpTooltip>(html`
            <mfp-tooltip
                content="A long description that needs far more room than the small button it describes"
                max-width="400"
                ><button>x</button></mfp-tooltip
            >
        `);
        await el.updateComplete;
        const { width } = el.shadowRoot!.querySelector('.bubble')!.getBoundingClientRect();
        expect(width, 'bubble width').to.be.within(399, 400);
    });

    it('keeps short text narrower than its maxWidth', async () => {
        const el = await fixture<MfpTooltip>(html`
            <mfp-tooltip content="Save" max-width="400"><button>x</button></mfp-tooltip>
        `);
        await el.updateComplete;
        const { width } = el.shadowRoot!.querySelector('.bubble')!.getBoundingClientRect();
        expect(width, 'bubble width').to.be.below(200);
    });
});

describe('<mfp-tooltip> keyboard', () => {
    async function setup() {
        const wrapper = await fixture<HTMLDivElement>(html`
            <div>
                <button id="before">Before</button>
                <mfp-tooltip content="Saves a copy"><button id="anchor">Save</button></mfp-tooltip>
                <button id="after">After</button>
            </div>
        `);
        const el = wrapper.querySelector<MfpTooltip>('mfp-tooltip')!;
        await el.updateComplete;
        wrapper.querySelector<HTMLButtonElement>('#before')!.focus();
        const bubble = el.shadowRoot!.querySelector('.bubble')!;
        return { wrapper, el, bubble };
    }

    it('shows when Tab focuses the trigger', async () => {
        const { wrapper, el, bubble } = await setup();
        await sendKeys({ press: 'Tab' });
        await el.updateComplete;
        expectFocused(wrapper.querySelector('#anchor'));
        expect(bubble.getAttribute('data-visible')).to.equal('true');
    });

    it('Escape hides it and leaves focus on the trigger', async () => {
        const { wrapper, el, bubble } = await setup();
        await sendKeys({ press: 'Tab' });
        await el.updateComplete;
        await sendKeys({ press: 'Escape' });
        await el.updateComplete;
        expect(bubble.getAttribute('data-visible')).to.equal('false');
        expectFocused(wrapper.querySelector('#anchor'));
    });

    it('hides when Tab moves focus away', async () => {
        const { el, bubble } = await setup();
        await sendKeys({ press: 'Tab' });
        await sendKeys({ press: 'Tab' });
        await el.updateComplete;
        expect(bubble.getAttribute('data-visible')).to.equal('false');
    });
});

describe('<mfp-tooltip> dismiss and hover (WCAG 1.4.13)', () => {
    afterEach(async () => {
        await resetMouse();
    });

    function isVisible(el: MfpTooltip) {
        return el.shadowRoot!.querySelector('.bubble')!.getAttribute('data-visible') === 'true';
    }

    function centerOf(node: Element): [number, number] {
        const r = node.getBoundingClientRect();
        return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)];
    }

    /**
     * Holds the tooltip's hide timer instead of letting it run. Each
     * sendMouse is a round trip to the test runner, and under a full
     * three-browser run one took 191ms, longer than the hide delay, so the
     * bubble hid before the pointer reached it. `release()` restores the
     * real timers and runs any hide that nothing cancelled.
     */
    function holdHideTimers() {
        const realSetTimeout = window.setTimeout;
        const realClearTimeout = window.clearTimeout;
        const held = new Map<number, () => void>();
        // Negative ids can't collide with the browser's own timer ids.
        let nextId = -1;
        window.setTimeout = ((handler: TimerHandler, ms?: number, ...args: unknown[]) => {
            if (ms !== HIDE_DELAY_MS || typeof handler !== 'function') {
                return realSetTimeout(handler, ms, ...args);
            }
            const id = nextId--;
            held.set(id, () => handler(...args));
            return id;
        }) as typeof window.setTimeout;
        window.clearTimeout = ((id?: number) => {
            if (id !== undefined && held.delete(id)) return;
            realClearTimeout(id);
        }) as typeof window.clearTimeout;
        return {
            get pending() {
                return held.size;
            },
            release() {
                window.setTimeout = realSetTimeout;
                window.clearTimeout = realClearTimeout;
                const hides = [...held.values()];
                held.clear();
                hides.forEach((hide) => hide());
            },
        };
    }

    it('Escape hides a hover-opened tooltip while focus is elsewhere', async () => {
        const wrapper = await fixture<HTMLDivElement>(html`
            <div>
                <button id="elsewhere">Elsewhere</button>
                <mfp-tooltip content="Saves a copy"><button>Save</button></mfp-tooltip>
            </div>
        `);
        const el = wrapper.querySelector<MfpTooltip>('mfp-tooltip')!;
        wrapper.querySelector<HTMLButtonElement>('#elsewhere')!.focus();
        el.dispatchEvent(new Event('mouseenter'));
        await el.updateComplete;
        expect(isVisible(el)).to.equal(true);
        await sendKeys({ press: 'Escape' });
        await el.updateComplete;
        expect(isVisible(el)).to.equal(false);
    });

    it('the first Escape hides the tooltip and leaves an enclosing dialog open', async () => {
        const dialog = await fixture<HTMLDialogElement>(html`
            <dialog>
                <mfp-tooltip content="Saves a copy"><button>Save</button></mfp-tooltip>
            </dialog>
        `);
        dialog.showModal();
        const el = dialog.querySelector<MfpTooltip>('mfp-tooltip')!;
        dialog.querySelector('button')!.focus();
        await el.updateComplete;
        expect(isVisible(el)).to.equal(true);

        await sendKeys({ press: 'Escape' });
        await el.updateComplete;
        expect(isVisible(el), 'tooltip after first Escape').to.equal(false);
        expect(dialog.open, 'dialog after first Escape').to.equal(true);

        await sendKeys({ press: 'Escape' });
        expect(dialog.open, 'dialog after second Escape').to.equal(false);
    });

    it('leaves Escape alone once the tooltip is removed', async () => {
        const el = await fixture<MfpTooltip>(html`
            <mfp-tooltip content="hi"><button>x</button></mfp-tooltip>
        `);
        el.dispatchEvent(new Event('mouseenter'));
        await el.updateComplete;
        el.remove();
        const press = new KeyboardEvent('keydown', {
            key: 'Escape',
            bubbles: true,
            cancelable: true,
        });
        document.body.dispatchEvent(press);
        expect(press.defaultPrevented).to.equal(false);
    });

    it('stays visible while the pointer moves from the trigger onto the bubble', async () => {
        const el = await fixture<MfpTooltip>(html`
            <mfp-tooltip content="Saves a copy of the document" placement="bottom">
                <button>Save</button>
            </mfp-tooltip>
        `);
        const trigger = el.querySelector('button')!;
        const bubble = el.shadowRoot!.querySelector('.bubble')!;
        await sendMouse({ type: 'move', position: centerOf(trigger) });
        await el.updateComplete;
        expect(isVisible(el), 'after hovering the trigger').to.equal(true);

        // Cross the gap below the trigger, then rest on the bubble.
        const [x] = centerOf(trigger);
        const gapY = Math.round(
            (trigger.getBoundingClientRect().bottom + bubble.getBoundingClientRect().top) / 2,
        );
        const timers = holdHideTimers();
        try {
            await sendMouse({ type: 'move', position: [x, gapY] });
            expect(timers.pending, 'hide scheduled after leaving the trigger').to.equal(1);
            await sendMouse({ type: 'move', position: centerOf(bubble) });
            expect(timers.pending, 'hide cancelled on reaching the bubble').to.equal(0);
        } finally {
            timers.release();
        }
        await wait(AFTER_HIDE_DELAY_MS);
        await el.updateComplete;
        expect(isVisible(el), 'resting on the bubble').to.equal(true);

        await sendMouse({ type: 'move', position: [x + 400, gapY + 400] });
        await wait(AFTER_HIDE_DELAY_MS);
        await el.updateComplete;
        expect(isVisible(el), 'after leaving both').to.equal(false);
    });
});

describe('<mfp-tooltip> accessibility', () => {
    it('points aria-describedby at an element in the same tree that holds the text', async () => {
        const el = await fixture<MfpTooltip>(html`
            <mfp-tooltip content="Copies the link"><button>Share</button></mfp-tooltip>
        `);
        await el.updateComplete;
        const trigger = el.querySelector('button')!;
        const description = document.getElementById(trigger.getAttribute('aria-describedby')!);
        expect(description, 'description element').to.exist;
        expect(description!.textContent!.trim()).to.equal('Copies the link');
    });

    it('updates the description when content changes', async () => {
        const el = await fixture<MfpTooltip>(html`
            <mfp-tooltip content="Before"><button>Share</button></mfp-tooltip>
        `);
        el.content = 'After';
        await el.updateComplete;
        const trigger = el.querySelector('button')!;
        const description = document.getElementById(trigger.getAttribute('aria-describedby')!);
        expect(description!.textContent!.trim()).to.equal('After');
    });

    it('moves the description when the trigger is replaced', async () => {
        const el = await fixture<MfpTooltip>(html`
            <mfp-tooltip content="Copies the link"><button id="old">Share</button></mfp-tooltip>
        `);
        await el.updateComplete;
        const oldTrigger = el.querySelector('#old')!;
        const oldId = oldTrigger.getAttribute('aria-describedby')!;
        const next = document.createElement('a');
        next.href = '#';
        next.textContent = 'Share link';
        oldTrigger.replaceWith(next);
        await new Promise((r) => setTimeout(r));
        await el.updateComplete;
        const description = document.getElementById(next.getAttribute('aria-describedby')!);
        expect(description!.textContent!.trim()).to.equal('Copies the link');
        expect(document.querySelectorAll(`#${oldId}`).length).to.be.at.most(1);
    });

    it('removes the description element when disconnected', async () => {
        const el = await fixture<MfpTooltip>(html`
            <mfp-tooltip content="Copies the link"><button>Share</button></mfp-tooltip>
        `);
        await el.updateComplete;
        const id = el.querySelector('button')!.getAttribute('aria-describedby')!;
        el.remove();
        expect(document.getElementById(id)).to.equal(null);
    });

    it('stays without a description while detached', async () => {
        const el = await fixture<MfpTooltip>(html`
            <mfp-tooltip content="Copies the link"><button>Share</button></mfp-tooltip>
        `);
        await el.updateComplete;
        el.remove();
        await new Promise((r) => setTimeout(r, 50));
        expect(el.querySelectorAll('span').length).to.equal(0);
    });

    it('restores the description when reattached after a pause', async () => {
        const el = await fixture<MfpTooltip>(html`
            <mfp-tooltip content="Copies the link"><button>Share</button></mfp-tooltip>
        `);
        await el.updateComplete;
        const parent = el.parentElement!;
        el.remove();
        // Let the slotchange from the removal fire while it's detached.
        await new Promise((r) => setTimeout(r));
        parent.append(el);
        await el.updateComplete;
        const trigger = el.querySelector('button')!;
        const description = document.getElementById(trigger.getAttribute('aria-describedby') ?? '');
        expect(description?.textContent?.trim()).to.equal('Copies the link');
    });

    it('hides the visible bubble from assistive technology', async () => {
        const el = await fixture<MfpTooltip>(html`
            <mfp-tooltip content="Copies the link"><button>Share</button></mfp-tooltip>
        `);
        const bubble = el.shadowRoot!.querySelector('[part="bubble"]')!;
        expect(bubble.getAttribute('aria-hidden')).to.equal('true');
    });

    it('passes axe', async () => {
        const el = await fixture<MfpTooltip>(html`
            <mfp-tooltip content="Copies the link"><button>Share</button></mfp-tooltip>
        `);
        await el.updateComplete;
        await expect(el).to.be.accessible();
    });
});

describe('<mfp-tooltip> viewport edges', () => {
    const MARGIN = 8;

    async function showAt(style: string, content = 'A tooltip long enough to overflow') {
        const el = await fixture<MfpTooltip>(html`
            <mfp-tooltip content=${content} style=${`position: fixed; ${style}`}>
                <button>x</button>
            </mfp-tooltip>
        `);
        el.querySelector('button')!.focus();
        await el.updateComplete;
        return el.shadowRoot!.querySelector<HTMLElement>('.bubble')!.getBoundingClientRect();
    }

    it('slides right to stay inside the left edge', async () => {
        const box = await showAt('left: 0; top: 100px');
        expect(box.left).to.be.closeTo(MARGIN, 1);
    });

    it('slides left to stay inside the right edge', async () => {
        const box = await showAt('right: 0; top: 100px');
        expect(box.right).to.be.closeTo(document.documentElement.clientWidth - MARGIN, 1);
    });

    it('stays centred on its trigger when there is room', async () => {
        const el = await fixture<MfpTooltip>(html`
            <mfp-tooltip content="Short" style="position: fixed; left: 300px; top: 100px">
                <button>x</button>
            </mfp-tooltip>
        `);
        el.querySelector('button')!.focus();
        await el.updateComplete;
        const bubble = el
            .shadowRoot!.querySelector<HTMLElement>('.bubble')!
            .getBoundingClientRect();
        const trigger = el.querySelector('button')!.getBoundingClientRect();
        expect(bubble.left + bubble.width / 2).to.be.closeTo(trigger.left + trigger.width / 2, 1);
    });
});
