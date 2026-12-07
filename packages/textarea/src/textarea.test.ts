import { expect, fixture, html } from '@open-wc/testing';
import { sendKeys } from '@web/test-runner-commands';
import './textarea.js';
import type { MfpTextarea } from './textarea.js';

describe('<mfp-textarea>', () => {
    it('renders with defaults', async () => {
        const el = await fixture<MfpTextarea>(html`<mfp-textarea label="Notes"></mfp-textarea>`);
        expect(el.size).to.equal('md');
        expect(el.shadowRoot?.querySelector('textarea')).to.exist;
    });

    it('fires input event with detail.value', async () => {
        const el = await fixture<MfpTextarea>(html`<mfp-textarea></mfp-textarea>`);
        let value = '';
        el.addEventListener('input', (e) => {
            value = (e as CustomEvent).detail.value;
        });
        const ta = el.shadowRoot!.querySelector('textarea')!;
        ta.value = 'hello';
        ta.dispatchEvent(new Event('input'));
        expect(value).to.equal('hello');
    });

    it('fires one input CustomEvent per keystroke when the user types', async () => {
        const el = await fixture<MfpTextarea>(html`<mfp-textarea label="Notes"></mfp-textarea>`);
        const events: Event[] = [];
        el.addEventListener('input', (e) => events.push(e));
        el.shadowRoot!.querySelector('textarea')!.focus();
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

    it('submits value to form', async () => {
        const form = await fixture<HTMLFormElement>(html`
            <form>
                <mfp-textarea name="notes" .value=${'hello world'}></mfp-textarea>
            </form>
        `);
        const fd = new FormData(form);
        expect(fd.get('notes')).to.equal('hello world');
    });

    it('reports invalid when required and empty', async () => {
        const el = await fixture<MfpTextarea>(html`<mfp-textarea required></mfp-textarea>`);
        expect(el.checkValidity()).to.equal(false);
        el.value = 'something';
        await el.updateComplete;
        expect(el.checkValidity()).to.equal(true);
    });

    it('the inner textarea fits inside its .control wrapper (box-sizing regression)', async () => {
        // Regression: without box-sizing: border-box, width: 100% + padding
        // pushed the textarea wider than .control, so the native resize handle
        // appeared outside the bordered area.
        const el = await fixture<MfpTextarea>(html`
            <mfp-textarea style="width: 400px;"></mfp-textarea>
        `);
        await el.updateComplete;
        const control = el.shadowRoot!.querySelector('.control') as HTMLElement;
        const textarea = el.shadowRoot!.querySelector('textarea') as HTMLTextAreaElement;
        expect(textarea.offsetWidth).to.be.at.most(control.offsetWidth);
    });
});

describe('<mfp-textarea> accessibility', () => {
    it('passes axe with a label and hint', async () => {
        const el = await fixture<MfpTextarea>(
            html`<mfp-textarea
                label="Notes"
                hint="Optional"
                placeholder="Anything else?"
            ></mfp-textarea>`,
        );
        await expect(el).to.be.accessible();
    });

    it('passes axe with an error', async () => {
        const el = await fixture<MfpTextarea>(
            html`<mfp-textarea label="Notes" required error="Add a note"></mfp-textarea>`,
        );
        await expect(el).to.be.accessible();
    });
});

describe('<mfp-textarea> form reset and fieldset', () => {
    it('form.reset() restores the starting value and the submitted value', async () => {
        const form = await fixture<HTMLFormElement>(html`
            <form><mfp-textarea name="notes" value="Hi" label="Notes"></mfp-textarea></form>
        `);
        const el = form.querySelector<MfpTextarea>('mfp-textarea')!;
        await el.updateComplete;
        const ta = el.shadowRoot!.querySelector('textarea')!;
        ta.focus();
        await sendKeys({ type: '!' });
        expect(new FormData(form).get('notes')).to.equal('Hi!');

        form.reset();
        await el.updateComplete;
        expect(el.value).to.equal('Hi');
        expect(ta.value).to.equal('Hi');
        expect(new FormData(form).get('notes')).to.equal('Hi');
    });

    it('a disabled fieldset disables the inner textarea without setting disabled', async () => {
        const form = await fixture<HTMLFormElement>(html`
            <form>
                <fieldset disabled><mfp-textarea label="Notes"></mfp-textarea></fieldset>
            </form>
        `);
        const fieldset = form.querySelector('fieldset')!;
        const el = form.querySelector<MfpTextarea>('mfp-textarea')!;
        await el.updateComplete;
        const ta = el.shadowRoot!.querySelector('textarea')!;
        expect(ta.disabled).to.equal(true);
        expect(el.disabled).to.equal(false);

        fieldset.disabled = false;
        await el.updateComplete;
        expect(ta.disabled).to.equal(false);
    });
});

describe('<mfp-textarea> constraint validation', () => {
    it('reportValidity() moves focus to the inner textarea when invalid', async () => {
        const el = await fixture<MfpTextarea>(
            html`<mfp-textarea label="Notes" required></mfp-textarea>`,
        );
        expect(el.reportValidity()).to.equal(false);
        const ta = el.shadowRoot!.querySelector('textarea')!;
        expect(el.shadowRoot!.activeElement === ta, 'inner textarea focused').to.equal(true);
    });
});

describe('<mfp-textarea> focus', () => {
    it('focus() moves focus to the inner <textarea>', async () => {
        const el = await fixture<MfpTextarea>(html`<mfp-textarea label="Notes"></mfp-textarea>`);
        const inner = el.shadowRoot!.querySelector('textarea');
        el.focus();
        // Compare by identity: chai stalls formatting elements in a failed equal.
        expect(el.shadowRoot!.activeElement === inner, 'inner control has focus').to.equal(true);
    });
});
