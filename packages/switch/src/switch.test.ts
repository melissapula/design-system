import { expect, fixture, html } from '@open-wc/testing';
import { resetMouse, sendMouse } from '@web/test-runner-commands';
import './switch.js';
import type { MfpSwitch } from './switch.js';

/** Click the middle of an element with the real mouse. */
async function clickCenter(node: Element) {
    const rect = node.getBoundingClientRect();
    await sendMouse({
        type: 'click',
        position: [Math.round(rect.x + rect.width / 2), Math.round(rect.y + rect.height / 2)],
    });
}

describe('<mfp-switch>', () => {
    it('renders unchecked by default', async () => {
        const el = await fixture<MfpSwitch>(html`<mfp-switch label="Test"></mfp-switch>`);
        expect(el.checked).to.equal(false);
        expect(el.shadowRoot?.querySelector('input')?.checked).to.equal(false);
    });

    it('uses role="switch" on the inner input', async () => {
        const el = await fixture<MfpSwitch>(html`<mfp-switch></mfp-switch>`);
        expect(el.shadowRoot?.querySelector('input')?.getAttribute('role')).to.equal('switch');
    });

    it('toggles via user change event', async () => {
        const el = await fixture<MfpSwitch>(html`<mfp-switch></mfp-switch>`);
        let detail: { checked: boolean } | null = null;
        el.addEventListener('change', (e) => {
            detail = (e as CustomEvent).detail;
        });
        const input = el.shadowRoot!.querySelector('input')!;
        input.checked = true;
        input.dispatchEvent(new Event('change'));
        expect(detail).to.deep.equal({ checked: true });
        expect(el.checked).to.equal(true);
    });

    it('submits value to form when checked', async () => {
        const form = await fixture<HTMLFormElement>(html`
            <form>
                <mfp-switch name="dark" value="yes" checked></mfp-switch>
            </form>
        `);
        const fd = new FormData(form);
        expect(fd.get('dark')).to.equal('yes');
    });

    it('does not submit when off', async () => {
        const form = await fixture<HTMLFormElement>(html`
            <form>
                <mfp-switch name="dark" value="yes"></mfp-switch>
            </form>
        `);
        const fd = new FormData(form);
        expect(fd.get('dark')).to.equal(null);
    });
});

describe('<mfp-switch> accessibility', () => {
    it('passes axe off, on and disabled', async () => {
        const el = await fixture<HTMLDivElement>(html`
            <div>
                <mfp-switch label="Wi-Fi"></mfp-switch>
                <mfp-switch label="Bluetooth" checked></mfp-switch>
                <mfp-switch label="Airplane mode" disabled></mfp-switch>
            </div>
        `);
        await expect(el).to.be.accessible();
    });
});

describe('<mfp-switch> form reset and fieldset', () => {
    it('form.reset() restores the starting checked state and the submitted value', async () => {
        const form = await fixture<HTMLFormElement>(html`
            <form><mfp-switch name="wifi" value="on" checked label="Wi-Fi"></mfp-switch></form>
        `);
        const el = form.querySelector<MfpSwitch>('mfp-switch')!;
        const input = el.shadowRoot!.querySelector('input')!;
        input.click();
        await el.updateComplete;
        expect(new FormData(form).get('wifi')).to.equal(null);

        form.reset();
        await el.updateComplete;
        expect(el.checked).to.equal(true);
        expect(input.checked).to.equal(true);
        expect(new FormData(form).get('wifi')).to.equal('on');
    });

    it('a disabled fieldset disables the inner input without setting disabled', async () => {
        const form = await fixture<HTMLFormElement>(html`
            <form>
                <fieldset disabled><mfp-switch label="Wi-Fi"></mfp-switch></fieldset>
            </form>
        `);
        const fieldset = form.querySelector('fieldset')!;
        const el = form.querySelector<MfpSwitch>('mfp-switch')!;
        await el.updateComplete;
        const input = el.shadowRoot!.querySelector('input')!;
        expect(input.disabled).to.equal(true);
        expect(el.disabled).to.equal(false);

        fieldset.disabled = false;
        await el.updateComplete;
        expect(input.disabled).to.equal(false);
    });
});

describe('<mfp-switch> mouse', () => {
    afterEach(() => resetMouse());

    it('clicking the visual track toggles it and fires change', async () => {
        const el = await fixture<MfpSwitch>(html`<mfp-switch label="Wi-Fi"></mfp-switch>`);
        let changes = 0;
        el.addEventListener('change', () => changes++);
        await clickCenter(el.shadowRoot!.querySelector('.track')!);
        await el.updateComplete;
        expect(el.checked).to.equal(true);
        expect(changes).to.equal(1);
    });
});

describe('<mfp-switch> focus', () => {
    it('focus() moves focus to the inner <input>', async () => {
        const el = await fixture<MfpSwitch>(html`<mfp-switch>Wi-Fi</mfp-switch>`);
        const inner = el.shadowRoot!.querySelector('input');
        el.focus();
        // Compare by identity: chai stalls formatting elements in a failed equal.
        expect(el.shadowRoot!.activeElement === inner, 'inner control has focus').to.equal(true);
    });
});
