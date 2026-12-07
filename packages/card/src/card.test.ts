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

    it('draws the footer divider and padding above slotted footer content', async () => {
        const el = await fixture<MfpCard>(html`
            <mfp-card>
                <p>Body</p>
                <div slot="footer" style="height: 20px">Footer</div>
            </mfp-card>
        `);
        await el.updateComplete;
        const footer = el.shadowRoot!.querySelector<HTMLElement>('[part="footer"]')!;
        const content = el.querySelector<HTMLElement>('[slot="footer"]')!;
        const footerBox = footer.getBoundingClientRect();
        const contentBox = content.getBoundingClientRect();
        // 1px border + 16px padding-top sit between the footer's edge and its content.
        expect(footerBox.height).to.be.closeTo(contentBox.height + 17, 1);
        expect(contentBox.top - footerBox.top).to.be.closeTo(17, 1);
    });

    it('drops only the footer padding when padding="none"', async () => {
        const el = await fixture<MfpCard>(html`
            <mfp-card padding="none">
                <div slot="footer" style="height: 20px">Footer</div>
            </mfp-card>
        `);
        await el.updateComplete;
        const footer = el.shadowRoot!.querySelector<HTMLElement>('[part="footer"]')!;
        const content = el.querySelector<HTMLElement>('[slot="footer"]')!;
        const gap = content.getBoundingClientRect().top - footer.getBoundingClientRect().top;
        expect(gap).to.be.closeTo(1, 0.5);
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
