import { expect, fixture, html } from '@open-wc/testing';
import './spinner.js';
import type { MfpSpinner } from './spinner.js';

describe('<mfp-spinner>', () => {
    it('puts the default label in the status as text, not as aria-label', async () => {
        const el = await fixture<MfpSpinner>(html`<mfp-spinner></mfp-spinner>`);
        const status = el.shadowRoot!.querySelector('[role="status"]')!;
        expect(status.textContent!.trim()).to.equal('Loading');
        expect(status.hasAttribute('aria-label')).to.equal(false);
    });

    it('accepts a custom label', async () => {
        const el = await fixture<MfpSpinner>(html`<mfp-spinner label="Saving…"></mfp-spinner>`);
        const status = el.shadowRoot!.querySelector('[role="status"]')!;
        expect(status.textContent!.trim()).to.equal('Saving…');
    });
});

describe('<mfp-spinner> accessibility', () => {
    it('passes axe with the default and a custom label', async () => {
        const el = await fixture<HTMLDivElement>(html`
            <div>
                <mfp-spinner></mfp-spinner>
                <mfp-spinner size="lg" label="Saving"></mfp-spinner>
            </div>
        `);
        await expect(el).to.be.accessible();
    });
});
