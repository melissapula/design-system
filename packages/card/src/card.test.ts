import { expect, fixture, html } from '@open-wc/testing';
import './card.js';
import type { MfpCard } from './card.js';

describe('<mfp-card>', () => {
    it('renders slotted body content with the default variant and padding', async () => {
        const el = await fixture<MfpCard>(html`<mfp-card><p>Body</p></mfp-card>`);
        expect(el.variant).to.equal('default');
        expect(el.padding).to.equal('default');
        expect(el.querySelector('p')!.assignedSlot).to.exist;
    });

    it('reflects variant and padding to attributes', async () => {
        const el = await fixture<MfpCard>(html`<mfp-card></mfp-card>`);
        el.variant = 'elevated';
        el.padding = 'roomy';
        await el.updateComplete;
        expect(el.getAttribute('variant')).to.equal('elevated');
        expect(el.getAttribute('padding')).to.equal('roomy');
    });

    it('marks the header and footer empty until something is slotted into them', async () => {
        const el = await fixture<MfpCard>(html`
            <mfp-card
                ><h3 slot="header">Title</h3>
                <p>Body</p></mfp-card
            >
        `);
        await el.updateComplete;
        const header = el.shadowRoot!.querySelector('[part="header"]')!;
        const footer = el.shadowRoot!.querySelector('[part="footer"]')!;
        expect(header.hasAttribute('data-empty')).to.equal(false);
        expect(footer.hasAttribute('data-empty')).to.equal(true);
    });

    it('passes axe with a header, body and footer', async () => {
        const el = await fixture<MfpCard>(html`
            <mfp-card variant="elevated">
                <h3 slot="header">Plan</h3>
                <p>Includes 10 projects.</p>
                <a slot="footer" href="/upgrade">Upgrade</a>
            </mfp-card>
        `);
        await expect(el).to.be.accessible();
    });
});
