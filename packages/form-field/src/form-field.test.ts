import { expect, fixture, html } from '@open-wc/testing';
import { resetMouse, sendMouse } from '@web/test-runner-commands';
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

    it('describes the control with the hint text, not ids it cannot reach', async () => {
        const el = await fixture<MfpFormField>(html`
            <mfp-form-field label="Nickname" hint="Shown on your profile"><input /></mfp-form-field>
        `);
        const input = el.querySelector('input')!;
        expect(input.getAttribute('aria-description')).to.equal('Shown on your profile');
        expect(input.hasAttribute('aria-describedby')).to.equal(false);
    });

    it('marks the control invalid when error is set after render, and clears it', async () => {
        const el = await fixture<MfpFormField>(html`
            <mfp-form-field label="Nickname" hint="Shown on your profile"><input /></mfp-form-field>
        `);
        const input = el.querySelector('input')!;
        expect(input.hasAttribute('aria-invalid')).to.equal(false);

        el.error = 'Pick a nickname';
        await el.updateComplete;
        expect(input.getAttribute('aria-invalid')).to.equal('true');
        expect(input.getAttribute('aria-description')).to.equal('Pick a nickname');

        el.error = '';
        await el.updateComplete;
        expect(input.hasAttribute('aria-invalid')).to.equal(false);
        expect(input.getAttribute('aria-description')).to.equal('Shown on your profile');
    });

    it('follows hint changes after render', async () => {
        const el = await fixture<MfpFormField>(html`
            <mfp-form-field label="Nickname"><input /></mfp-form-field>
        `);
        const input = el.querySelector('input')!;
        el.hint = 'Shown on your profile';
        await el.updateComplete;
        expect(input.getAttribute('aria-description')).to.equal('Shown on your profile');
        el.hint = '';
        await el.updateComplete;
        expect(input.hasAttribute('aria-description')).to.equal(false);
    });

    it('marks the control required when required changes, keeping a consumer value', async () => {
        const el = await fixture<MfpFormField>(html`
            <mfp-form-field label="Nickname"><input /></mfp-form-field>
        `);
        const input = el.querySelector('input')!;
        el.required = true;
        await el.updateComplete;
        expect(input.getAttribute('aria-required')).to.equal('true');
        el.required = false;
        await el.updateComplete;
        expect(input.hasAttribute('aria-required')).to.equal(false);

        const own = await fixture<MfpFormField>(html`
            <mfp-form-field label="Nickname"><input aria-required="true" /></mfp-form-field>
        `);
        own.required = true;
        await own.updateComplete;
        own.required = false;
        await own.updateComplete;
        expect(own.querySelector('input')!.getAttribute('aria-required')).to.equal('true');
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

describe('<mfp-form-field> label click', () => {
    afterEach(() => resetMouse());

    /** Clicks the centre of the shadow-root label with a real mouse event. */
    async function clickLabel(el: MfpFormField) {
        const label = el.shadowRoot!.querySelector('label')!;
        const box = label.getBoundingClientRect();
        await sendMouse({
            type: 'click',
            position: [Math.round(box.x + box.width / 2), Math.round(box.y + box.height / 2)],
        });
    }

    it('focuses a slotted text input', async () => {
        const el = await fixture<MfpFormField>(html`
            <mfp-form-field label="Name"><input type="text" /></mfp-form-field>
        `);
        await clickLabel(el);
        // Compare as a boolean: chai hangs building a diff of two elements.
        const input = el.querySelector('input');
        expect(
            document.activeElement === input,
            `expected focus on the input, got ${document.activeElement?.tagName}`,
        ).to.equal(true);
    });

    it('toggles a slotted checkbox exactly once per click', async () => {
        const el = await fixture<MfpFormField>(html`
            <mfp-form-field label="Subscribe" orientation="horizontal"
                ><input type="checkbox"
            /></mfp-form-field>
        `);
        const input = el.querySelector('input')!;
        await clickLabel(el);
        expect(input.checked).to.equal(true);
        await clickLabel(el);
        expect(input.checked).to.equal(false);
    });

    it('does nothing when the control is disabled by a fieldset', async () => {
        const fieldset = await fixture<HTMLFieldSetElement>(html`
            <fieldset disabled>
                <mfp-form-field label="Subscribe"><input type="checkbox" /></mfp-form-field>
            </fieldset>
        `);
        const el = fieldset.querySelector<MfpFormField>('mfp-form-field')!;
        await el.updateComplete;
        await clickLabel(el);
        expect(el.querySelector('input')!.checked).to.equal(false);
    });

    it('renders no dangling for attribute on the label', async () => {
        const el = await fixture<MfpFormField>(html`
            <mfp-form-field label="Name"><input type="text" /></mfp-form-field>
        `);
        expect(el.shadowRoot!.querySelector('label')!.hasAttribute('for')).to.equal(false);
    });
});
