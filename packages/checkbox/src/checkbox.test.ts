import { expect, fixture, html } from '@open-wc/testing';
import { resetMouse, sendMouse } from '@web/test-runner-commands';
import './checkbox.js';
import type { MfpCheckbox } from './checkbox.js';

/** Click the middle of an element with the real mouse. */
async function clickCenter(node: Element) {
    const rect = node.getBoundingClientRect();
    await sendMouse({
        type: 'click',
        position: [Math.round(rect.x + rect.width / 2), Math.round(rect.y + rect.height / 2)],
    });
}

describe('<mfp-checkbox>', () => {
    it('renders unchecked by default', async () => {
        const el = await fixture<MfpCheckbox>(html`<mfp-checkbox label="Test"></mfp-checkbox>`);
        expect(el.checked).to.equal(false);
        expect(el.shadowRoot?.querySelector('input')?.checked).to.equal(false);
    });

    it('reflects checked attribute when toggled via property', async () => {
        const el = await fixture<MfpCheckbox>(html`<mfp-checkbox></mfp-checkbox>`);
        el.checked = true;
        await el.updateComplete;
        expect(el.hasAttribute('checked')).to.equal(true);
    });

    it('fires change event with detail.checked', async () => {
        const el = await fixture<MfpCheckbox>(html`<mfp-checkbox></mfp-checkbox>`);
        let detail: { checked: boolean } | null = null;
        el.addEventListener('change', (e) => {
            detail = (e as CustomEvent).detail;
        });
        const input = el.shadowRoot!.querySelector('input')!;
        input.checked = true;
        input.dispatchEvent(new Event('change'));
        expect(detail).to.deep.equal({ checked: true });
    });

    it('submits value to form when checked', async () => {
        const form = await fixture<HTMLFormElement>(html`
            <form>
                <mfp-checkbox name="agree" value="yes" checked></mfp-checkbox>
            </form>
        `);
        const fd = new FormData(form);
        expect(fd.get('agree')).to.equal('yes');
    });

    it('does not submit when unchecked', async () => {
        const form = await fixture<HTMLFormElement>(html`
            <form>
                <mfp-checkbox name="agree" value="yes"></mfp-checkbox>
            </form>
        `);
        const fd = new FormData(form);
        expect(fd.get('agree')).to.equal(null);
    });

    it('reports validity when required and unchecked', async () => {
        const el = await fixture<MfpCheckbox>(html`<mfp-checkbox required></mfp-checkbox>`);
        expect(el.checkValidity()).to.equal(false);
        el.checked = true;
        await el.updateComplete;
        expect(el.checkValidity()).to.equal(true);
    });

    it('shows indeterminate mark when indeterminate is true', async () => {
        const el = await fixture<MfpCheckbox>(html`<mfp-checkbox indeterminate></mfp-checkbox>`);
        const input = el.shadowRoot!.querySelector('input')!;
        expect(input.indeterminate).to.equal(true);
        expect(input.getAttribute('aria-checked')).to.equal('mixed');
    });
});

describe('<mfp-checkbox> accessibility', () => {
    it('passes axe unchecked, checked, indeterminate and disabled', async () => {
        const el = await fixture<HTMLDivElement>(html`
            <div>
                <mfp-checkbox label="Email me"></mfp-checkbox>
                <mfp-checkbox label="Text me" checked></mfp-checkbox>
                <mfp-checkbox label="Select all" indeterminate></mfp-checkbox>
                <mfp-checkbox label="Call me" disabled></mfp-checkbox>
            </div>
        `);
        await expect(el).to.be.accessible();
    });
});

describe('<mfp-checkbox> form reset and fieldset', () => {
    it('form.reset() restores the starting checked state and the submitted value', async () => {
        const form = await fixture<HTMLFormElement>(html`
            <form>
                <mfp-checkbox name="a" value="yes" checked label="A"></mfp-checkbox>
                <mfp-checkbox name="b" value="yes" label="B"></mfp-checkbox>
            </form>
        `);
        const [a, b] = [...form.querySelectorAll<MfpCheckbox>('mfp-checkbox')] as [
            MfpCheckbox,
            MfpCheckbox,
        ];
        a.shadowRoot!.querySelector('input')!.click();
        b.shadowRoot!.querySelector('input')!.click();
        await Promise.all([a.updateComplete, b.updateComplete]);
        expect([a.checked, b.checked]).to.deep.equal([false, true]);

        form.reset();
        await Promise.all([a.updateComplete, b.updateComplete]);
        expect([a.checked, b.checked]).to.deep.equal([true, false]);
        expect(a.shadowRoot!.querySelector('input')!.checked).to.equal(true);
        expect(b.shadowRoot!.querySelector('input')!.checked).to.equal(false);
        const fd = new FormData(form);
        expect([fd.get('a'), fd.get('b')]).to.deep.equal(['yes', null]);
    });

    it('a disabled fieldset disables the inner input without setting disabled', async () => {
        const form = await fixture<HTMLFormElement>(html`
            <form>
                <fieldset disabled><mfp-checkbox label="A"></mfp-checkbox></fieldset>
            </form>
        `);
        const fieldset = form.querySelector('fieldset')!;
        const el = form.querySelector<MfpCheckbox>('mfp-checkbox')!;
        await el.updateComplete;
        const input = el.shadowRoot!.querySelector('input')!;
        expect(input.disabled).to.equal(true);
        expect(el.disabled).to.equal(false);

        fieldset.disabled = false;
        await el.updateComplete;
        expect(input.disabled).to.equal(false);
    });
});

describe('<mfp-checkbox> mouse', () => {
    afterEach(() => resetMouse());

    it('clicking the visual box toggles it and fires change', async () => {
        const el = await fixture<MfpCheckbox>(html`<mfp-checkbox label="Agree"></mfp-checkbox>`);
        let changes = 0;
        el.addEventListener('change', () => changes++);
        await clickCenter(el.shadowRoot!.querySelector('.box')!);
        await el.updateComplete;
        expect(el.checked).to.equal(true);
        expect(changes).to.equal(1);
    });

    it('a checkbox without a label can be toggled by clicking its box', async () => {
        const el = await fixture<MfpCheckbox>(
            html`<mfp-checkbox aria-label="Select row"></mfp-checkbox>`,
        );
        await clickCenter(el.shadowRoot!.querySelector('.box')!);
        await el.updateComplete;
        expect(el.checked).to.equal(true);
        await clickCenter(el.shadowRoot!.querySelector('.box')!);
        await el.updateComplete;
        expect(el.checked).to.equal(false);
    });

    it('clicking the label text still toggles it once', async () => {
        const el = await fixture<MfpCheckbox>(html`<mfp-checkbox label="Agree"></mfp-checkbox>`);
        await clickCenter(el.shadowRoot!.querySelector('[part="label"]')!);
        await el.updateComplete;
        expect(el.checked).to.equal(true);
    });
});

describe('<mfp-checkbox> focus', () => {
    it('focus() moves focus to the inner <input>', async () => {
        const el = await fixture<MfpCheckbox>(html`<mfp-checkbox>Agree</mfp-checkbox>`);
        const inner = el.shadowRoot!.querySelector('input');
        el.focus();
        // Compare by identity: chai stalls formatting elements in a failed equal.
        expect(el.shadowRoot!.activeElement === inner, 'inner control has focus').to.equal(true);
    });

    it('form validation focuses the unchecked required checkbox', async () => {
        const form = await fixture<HTMLFormElement>(html`
            <form>
                <button>Submit</button>
                <mfp-checkbox required>Agree</mfp-checkbox>
            </form>
        `);
        const el = form.querySelector<MfpCheckbox>('mfp-checkbox')!;
        await el.updateComplete;
        form.querySelector('button')!.focus();
        form.reportValidity();
        const input = el.shadowRoot!.querySelector('input');
        expect(el.shadowRoot!.activeElement === input, 'checkbox input has focus').to.equal(true);
    });
});
