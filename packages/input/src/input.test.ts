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

describe('<mfp-input> form reset and fieldset', () => {
    it('form.reset() restores the starting value and the submitted value', async () => {
        const form = await fixture<HTMLFormElement>(html`
            <form><mfp-input name="city" value="Oslo" label="City"></mfp-input></form>
        `);
        const el = form.querySelector<MfpInput>('mfp-input')!;
        await el.updateComplete;
        const input = el.shadowRoot!.querySelector('input')!;
        input.focus();
        await sendKeys({ type: 'x' });
        expect(new FormData(form).get('city')).to.equal('Oslox');

        form.reset();
        await el.updateComplete;
        expect(el.value).to.equal('Oslo');
        expect(input.value).to.equal('Oslo');
        expect(new FormData(form).get('city')).to.equal('Oslo');
    });

    it('a disabled fieldset disables the inner input without setting disabled', async () => {
        const form = await fixture<HTMLFormElement>(html`
            <form>
                <fieldset disabled><mfp-input name="city" label="City"></mfp-input></fieldset>
            </form>
        `);
        const fieldset = form.querySelector('fieldset')!;
        const el = form.querySelector<MfpInput>('mfp-input')!;
        await el.updateComplete;
        const input = el.shadowRoot!.querySelector('input')!;
        expect(input.disabled).to.equal(true);
        expect(el.disabled).to.equal(false);
        expect(getComputedStyle(el).opacity).to.equal('0.5');

        fieldset.disabled = false;
        await el.updateComplete;
        expect(input.disabled).to.equal(false);
    });

    it('stays disabled when its own disabled is set and the fieldset toggles', async () => {
        const form = await fixture<HTMLFormElement>(html`
            <form>
                <fieldset><mfp-input label="City" disabled></mfp-input></fieldset>
            </form>
        `);
        const fieldset = form.querySelector('fieldset')!;
        const el = form.querySelector<MfpInput>('mfp-input')!;
        fieldset.disabled = true;
        await el.updateComplete;
        fieldset.disabled = false;
        await el.updateComplete;
        expect(el.disabled).to.equal(true);
        expect(el.shadowRoot!.querySelector('input')!.disabled).to.equal(true);
    });
});

describe('<mfp-input> constraint validation', () => {
    it('is invalid with typeMismatch when type="email" holds a non-email', async () => {
        const el = await fixture<MfpInput>(
            html`<mfp-input label="Email" type="email" value="abc"></mfp-input>`,
        );
        expect(el.checkValidity()).to.equal(false);
        el.value = 'a@b.co';
        await el.updateComplete;
        expect(el.checkValidity()).to.equal(true);
    });

    it('blocks a form submit while the email is malformed', async () => {
        const form = await fixture<HTMLFormElement>(html`
            <form><mfp-input name="email" type="email" value="abc" label="Email"></mfp-input></form>
        `);
        await form.querySelector<MfpInput>('mfp-input')!.updateComplete;
        expect(form.checkValidity()).to.equal(false);
    });

    it('an explicit error still wins over a valid value', async () => {
        const el = await fixture<MfpInput>(
            html`<mfp-input label="Email" type="email" value="a@b.co" error="Taken"></mfp-input>`,
        );
        expect(el.checkValidity()).to.equal(false);
    });

    it('reportValidity() moves focus to the inner input when invalid', async () => {
        const el = await fixture<MfpInput>(html`<mfp-input label="Name" required></mfp-input>`);
        expect(el.reportValidity()).to.equal(false);
        const input = el.shadowRoot!.querySelector('input')!;
        expect(el.shadowRoot!.activeElement === input, 'inner input focused').to.equal(true);
    });
});

describe('<mfp-input> focus', () => {
    it('focus() moves focus to the inner <input>', async () => {
        const el = await fixture<MfpInput>(html`<mfp-input label="Name"></mfp-input>`);
        const inner = el.shadowRoot!.querySelector('input');
        el.focus();
        // Compare by identity: chai stalls formatting elements in a failed equal.
        expect(el.shadowRoot!.activeElement === inner, 'inner control has focus').to.equal(true);
    });
});
