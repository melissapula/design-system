import { expect, fixture, html } from '@open-wc/testing';
import './icon-button.js';
import type { MfpIconButton } from './icon-button.js';

const ICON = html`<svg viewBox="0 0 16 16" aria-hidden="true">
    <path d="M2 2h12v12H2z"></path>
</svg>`;

describe('<mfp-icon-button>', () => {
    it('uses its label as the inner button accessible name', async () => {
        const el = await fixture<MfpIconButton>(
            html`<mfp-icon-button label="Close">${ICON}</mfp-icon-button>`,
        );
        const button = el.shadowRoot!.querySelector('button')!;
        expect(button.getAttribute('aria-label')).to.equal('Close');
        expect(button.type).to.equal('button');
    });

    it('reflects variant, size and disabled', async () => {
        const el = await fixture<MfpIconButton>(
            html`<mfp-icon-button label="Close">${ICON}</mfp-icon-button>`,
        );
        el.variant = 'danger';
        el.size = 'lg';
        el.disabled = true;
        await el.updateComplete;
        expect(el.getAttribute('variant')).to.equal('danger');
        expect(el.getAttribute('size')).to.equal('lg');
        expect(el.shadowRoot!.querySelector('button')!.disabled).to.equal(true);
    });

    it('passes axe in each variant', async () => {
        const el = await fixture<HTMLDivElement>(html`
            <div>
                <mfp-icon-button label="Edit" variant="primary">${ICON}</mfp-icon-button>
                <mfp-icon-button label="Copy" variant="secondary">${ICON}</mfp-icon-button>
                <mfp-icon-button label="Delete" variant="danger">${ICON}</mfp-icon-button>
                <mfp-icon-button label="Close" disabled>${ICON}</mfp-icon-button>
            </div>
        `);
        await expect(el).to.be.accessible();
    });
});
