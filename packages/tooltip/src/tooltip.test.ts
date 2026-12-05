import { expect, fixture, html } from '@open-wc/testing';
import './tooltip.js';
import type { MfpTooltip } from './tooltip.js';

describe('<mfp-tooltip>', () => {
    it('wires aria-describedby on the first slotted child', async () => {
        const el = await fixture<MfpTooltip>(html`
            <mfp-tooltip content="hello"><button>Anchor</button></mfp-tooltip>
        `);
        const btn = el.querySelector('button')!;
        await el.updateComplete;
        expect(btn.getAttribute('aria-describedby')).to.match(/^mfp-tooltip-/);
    });

    it('shows on mouseenter and hides on mouseleave', async () => {
        const el = await fixture<MfpTooltip>(html`
            <mfp-tooltip content="hi"><button>x</button></mfp-tooltip>
        `);
        const bubble = el.shadowRoot!.querySelector('.bubble')!;
        expect(bubble.getAttribute('data-visible')).to.equal('false');
        el.dispatchEvent(new Event('mouseenter'));
        await el.updateComplete;
        expect(bubble.getAttribute('data-visible')).to.equal('true');
        el.dispatchEvent(new Event('mouseleave'));
        await el.updateComplete;
        expect(bubble.getAttribute('data-visible')).to.equal('false');
    });

    it('hides on Escape key', async () => {
        const el = await fixture<MfpTooltip>(html`
            <mfp-tooltip content="hi"><button>x</button></mfp-tooltip>
        `);
        el.dispatchEvent(new Event('mouseenter'));
        await el.updateComplete;
        el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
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
        expect(bubble.style.maxWidth).to.equal('400px');
    });

    it('applies maxWidth as a string (used verbatim for unit support)', async () => {
        const el = await fixture<MfpTooltip>(html`
            <mfp-tooltip content="hi" max-width="20rem"><button>x</button></mfp-tooltip>
        `);
        await el.updateComplete;
        const bubble = el.shadowRoot!.querySelector('.bubble') as HTMLElement;
        expect(bubble.style.maxWidth).to.equal('20rem');
    });

    it('defaults maxWidth to 240px and minWidth to 80px', async () => {
        const el = await fixture<MfpTooltip>(html`
            <mfp-tooltip content="hi"><button>x</button></mfp-tooltip>
        `);
        await el.updateComplete;
        const bubble = el.shadowRoot!.querySelector('.bubble') as HTMLElement;
        expect(bubble.style.maxWidth).to.equal('240px');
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
