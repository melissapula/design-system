import { expect, fixture, html } from '@open-wc/testing';
import './radio.js';
import type { MfpRadio } from './radio.js';

describe('<mfp-radio>', () => {
    it('renders unchecked by default', async () => {
        const el = await fixture<MfpRadio>(html`<mfp-radio label="Test"></mfp-radio>`);
        expect(el.checked).to.equal(false);
    });

    it('reflects checked attribute', async () => {
        const el = await fixture<MfpRadio>(html`<mfp-radio></mfp-radio>`);
        el.checked = true;
        await el.updateComplete;
        expect(el.hasAttribute('checked')).to.equal(true);
    });

    it('unchecks siblings with same name when selected', async () => {
        const container = await fixture<HTMLDivElement>(html`
            <div>
                <mfp-radio name="g" value="a" checked></mfp-radio>
                <mfp-radio name="g" value="b"></mfp-radio>
                <mfp-radio name="g" value="c"></mfp-radio>
            </div>
        `);
        const radios = container.querySelectorAll<MfpRadio>('mfp-radio');
        // Simulate user clicking the second radio
        const second = radios[1]!;
        const innerInput = second.shadowRoot!.querySelector('input')!;
        innerInput.checked = true;
        innerInput.dispatchEvent(new Event('change'));
        await second.updateComplete;
        expect(radios[0]!.checked).to.equal(false);
        expect(radios[1]!.checked).to.equal(true);
        expect(radios[2]!.checked).to.equal(false);
    });

    it('submits the checked value to form under name', async () => {
        const form = await fixture<HTMLFormElement>(html`
            <form>
                <mfp-radio name="g" value="a"></mfp-radio>
                <mfp-radio name="g" value="b" checked></mfp-radio>
            </form>
        `);
        const fd = new FormData(form);
        expect(fd.get('g')).to.equal('b');
    });
});

describe('<mfp-radio> accessibility', () => {
    it('passes axe for a group with one checked and one disabled', async () => {
        const el = await fixture<HTMLDivElement>(html`
            <div>
                <mfp-radio name="size" value="sm" label="Small" checked></mfp-radio>
                <mfp-radio name="size" value="md" label="Medium"></mfp-radio>
                <mfp-radio name="size" value="lg" label="Large" disabled></mfp-radio>
            </div>
        `);
        await expect(el).to.be.accessible();
    });
});

describe('<mfp-radio> form reset and fieldset', () => {
    it('form.reset() restores the radio that started checked and the submitted value', async () => {
        const form = await fixture<HTMLFormElement>(html`
            <form>
                <mfp-radio name="g" value="a" checked label="A"></mfp-radio>
                <mfp-radio name="g" value="b" label="B"></mfp-radio>
            </form>
        `);
        const [a, b] = [...form.querySelectorAll<MfpRadio>('mfp-radio')] as [MfpRadio, MfpRadio];
        b.shadowRoot!.querySelector('input')!.click();
        await Promise.all([a.updateComplete, b.updateComplete]);
        expect(new FormData(form).get('g')).to.equal('b');

        form.reset();
        await Promise.all([a.updateComplete, b.updateComplete]);
        expect([a.checked, b.checked]).to.deep.equal([true, false]);
        expect(new FormData(form).get('g')).to.equal('a');
    });

    it('a disabled fieldset disables the inner radio without setting disabled', async () => {
        const form = await fixture<HTMLFormElement>(html`
            <form>
                <fieldset disabled><mfp-radio name="g" label="A"></mfp-radio></fieldset>
            </form>
        `);
        const fieldset = form.querySelector('fieldset')!;
        const el = form.querySelector<MfpRadio>('mfp-radio')!;
        await el.updateComplete;
        const input = el.shadowRoot!.querySelector('input')!;
        expect(input.disabled).to.equal(true);
        expect(el.disabled).to.equal(false);

        fieldset.disabled = false;
        await el.updateComplete;
        expect(input.disabled).to.equal(false);
    });
});
