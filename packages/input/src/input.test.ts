import { expect, fixture, html, oneEvent } from '@open-wc/testing';
import { sendKeys } from '@web/test-runner-commands';
import './input.js';
import type { MfpInput } from './input.js';

describe('<mfp-input>', () => {
    it('renders a labelled text input by default', async () => {
        const el = await fixture<MfpInput>(html`<mfp-input label="Name"></mfp-input>`);
        const input = el.shadowRoot!.querySelector('input')!;
        expect(input.type).to.equal('text');
        expect(el.shadowRoot!.querySelector('label')!.htmlFor).to.equal(input.id);
    });

    it('reflects size, disabled, readonly and required', async () => {
        const el = await fixture<MfpInput>(html`<mfp-input label="Name"></mfp-input>`);
        el.size = 'lg';
        el.disabled = true;
        el.readonly = true;
        el.required = true;
        await el.updateComplete;
        expect(el.getAttribute('size')).to.equal('lg');
        const input = el.shadowRoot!.querySelector('input')!;
        expect([input.disabled, input.readOnly, input.required]).to.deep.equal([true, true, true]);
    });

    it('sets the inner input from the value property', async () => {
        const el = await fixture<MfpInput>(html`<mfp-input label="Name"></mfp-input>`);
        el.value = 'Ada';
        await el.updateComplete;
        expect(el.shadowRoot!.querySelector('input')!.value).to.equal('Ada');
    });

    it('fires input with detail.value when the user types', async () => {
        const el = await fixture<MfpInput>(html`<mfp-input label="Name"></mfp-input>`);
        const input = el.shadowRoot!.querySelector('input')!;
        input.value = 'Ada';
        setTimeout(() => input.dispatchEvent(new Event('input', { bubbles: true })));
        const event = await oneEvent(el, 'input');
        expect(el.value).to.equal('Ada');
        expect((event as CustomEvent).detail.value).to.equal('Ada');
    });

    it('fires one input CustomEvent per keystroke when the user types', async () => {
        const el = await fixture<MfpInput>(html`<mfp-input label="Name"></mfp-input>`);
        const events: Event[] = [];
        el.addEventListener('input', (e) => events.push(e));
        el.shadowRoot!.querySelector('input')!.focus();
        await sendKeys({ type: 'Ada' });
        expect(events.length, 'host input events').to.equal(3);
        expect(events.every((e) => e instanceof CustomEvent)).to.equal(true);
        expect(events.map((e) => (e as CustomEvent).detail.value)).to.deep.equal([
            'A',
            'Ad',
            'Ada',
        ]);
        expect(el.value).to.equal('Ada');
    });

    it('fires change with detail.value when the user commits', async () => {
        const el = await fixture<MfpInput>(html`<mfp-input label="Name"></mfp-input>`);
        const input = el.shadowRoot!.querySelector('input')!;
        input.value = 'Grace';
        setTimeout(() => input.dispatchEvent(new Event('change')));
        const event = (await oneEvent(el, 'change')) as CustomEvent<{ value: string }>;
        expect(event.detail.value).to.equal('Grace');
        expect(el.value).to.equal('Grace');
    });

    it('submits its value to a form under its name', async () => {
        const form = await fixture<HTMLFormElement>(html`
            <form><mfp-input name="email" value="a@b.co" label="Email"></mfp-input></form>
        `);
        await form.querySelector<MfpInput>('mfp-input')!.updateComplete;
        expect(new FormData(form).get('email')).to.equal('a@b.co');
    });

    it('passes axe with a hint', async () => {
        const el = await fixture<MfpInput>(
            html`<mfp-input label="Email" type="email" hint="We never share it"></mfp-input>`,
        );
        await expect(el).to.be.accessible();
    });

    it('passes axe with an error', async () => {
        const el = await fixture<MfpInput>(
            html`<mfp-input label="Email" required error="Enter an email"></mfp-input>`,
        );
        await expect(el).to.be.accessible();
    });
});
