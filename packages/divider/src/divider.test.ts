import { expect, fixture, html } from '@open-wc/testing';
import './divider.js';
import type { MfpDivider } from './divider.js';

describe('<mfp-divider>', () => {
    it('renders a single hr without label', async () => {
        const el = await fixture<MfpDivider>(html`<mfp-divider></mfp-divider>`);
        expect(el.shadowRoot?.querySelectorAll('hr').length).to.equal(1);
    });

    it('renders two hr elements when a label is set', async () => {
        const el = await fixture<MfpDivider>(html`<mfp-divider label="or"></mfp-divider>`);
        expect(el.shadowRoot?.querySelectorAll('hr').length).to.equal(2);
        expect(el.shadowRoot?.querySelector('.label')?.textContent?.trim()).to.equal('or');
    });
});

describe('<mfp-divider> orientation', () => {
    it('marks a vertical separator with aria-orientation="vertical"', async () => {
        const el = await fixture<MfpDivider>(
            html`<mfp-divider orientation="vertical"></mfp-divider>`,
        );
        const hr = el.shadowRoot!.querySelector('hr')!;
        expect(hr.getAttribute('aria-orientation')).to.equal('vertical');
    });

    it('leaves a horizontal separator on its default orientation', async () => {
        const el = await fixture<MfpDivider>(html`<mfp-divider></mfp-divider>`);
        expect(el.shadowRoot!.querySelector('hr')!.hasAttribute('aria-orientation')).to.equal(
            false,
        );
    });
});

describe('<mfp-divider> accessibility', () => {
    it('passes axe plain, labelled and vertical', async () => {
        const el = await fixture<HTMLDivElement>(html`
            <div>
                <mfp-divider></mfp-divider>
                <mfp-divider label="or"></mfp-divider>
                <mfp-divider orientation="vertical"></mfp-divider>
            </div>
        `);
        await expect(el).to.be.accessible();
    });
});
