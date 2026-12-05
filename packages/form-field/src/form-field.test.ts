import { expect, fixture, html } from '@open-wc/testing';
import './form-field.js';
import type { MfpFormField } from './form-field.js';

describe('<mfp-form-field>', () => {
    it('renders the label and hint', async () => {
        const el = await fixture<MfpFormField>(html`
            <mfp-form-field label="Subscribe" hint="Twice a week"
                ><input type="checkbox"
            /></mfp-form-field>
        `);
        expect(el.shadowRoot!.querySelector('[part="label"]')!.textContent).to.include('Subscribe');
        expect(el.shadowRoot!.querySelector('[part="hint"]')!.textContent).to.include(
            'Twice a week',
        );
    });

    it('shows the error instead of the hint', async () => {
        const el = await fixture<MfpFormField>(html`
            <mfp-form-field label="Date" hint="Any day" error="Required"
                ><input type="date"
            /></mfp-form-field>
        `);
        expect(el.shadowRoot!.querySelector('[part="error"]')!.textContent).to.include('Required');
        expect(el.shadowRoot!.querySelector('[part="hint"]')).to.equal(null);
    });

    it('reflects required and orientation', async () => {
        const el = await fixture<MfpFormField>(
            html`<mfp-form-field label="X"><input /></mfp-form-field>`,
        );
        el.required = true;
        el.orientation = 'horizontal';
        await el.updateComplete;
        expect(el.hasAttribute('required')).to.equal(true);
        expect(el.getAttribute('orientation')).to.equal('horizontal');
    });

    it('names a slotted native control with the label and follows label changes', async () => {
        const el = await fixture<MfpFormField>(html`
            <mfp-form-field label="Nickname"><input /></mfp-form-field>
        `);
        const input = el.querySelector('input')!;
        expect(input.getAttribute('aria-label')).to.equal('Nickname');
        el.label = 'Display name';
        await el.updateComplete;
        expect(input.getAttribute('aria-label')).to.equal('Display name');
    });

    it('leaves a control the consumer already labelled alone', async () => {
        const el = await fixture<MfpFormField>(html`
            <mfp-form-field label="Nickname"><input aria-label="Own name" /></mfp-form-field>
        `);
        el.label = 'Display name';
        await el.updateComplete;
        expect(el.querySelector('input')!.getAttribute('aria-label')).to.equal('Own name');
    });

    it('passes axe with a hint', async () => {
        const el = await fixture<MfpFormField>(html`
            <mfp-form-field label="Nickname" hint="Shown on your profile"><input /></mfp-form-field>
        `);
        await el.updateComplete;
        await expect(el).to.be.accessible();
    });

    it('passes axe with an error', async () => {
        const el = await fixture<MfpFormField>(html`
            <mfp-form-field label="Date of birth" required error="Required"
                ><input type="date"
            /></mfp-form-field>
        `);
        await el.updateComplete;
        await expect(el).to.be.accessible();
    });
});
