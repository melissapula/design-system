import { expect, fixture, html } from '@open-wc/testing';
import { sendKeys } from '@web/test-runner-commands';
import './select.js';
import type { MfpSelect } from './select.js';

/** Short label for an element, for failure messages. */
function nameOf(node: Element | null | undefined): string {
    if (!node) return 'nothing';
    const id = node.id ? `#${node.id}` : '';
    const cls =
        typeof node.className === 'string' && node.className
            ? `.${node.className.split(' ')[0]}`
            : '';
    return `<${node.tagName.toLowerCase()}${id}${cls}>`;
}

/**
 * Assert which element has focus in `root`. Compares by identity, but fails
 * with element names: chai stalls formatting Lit elements in a failed equal.
 */
function expectFocused(
    expected: Element | null | undefined,
    root: Document | ShadowRoot = document,
) {
    const actual = root.activeElement;
    expect(
        actual === expected,
        `expected focus on ${nameOf(expected)}, got ${nameOf(actual)}`,
    ).to.equal(true);
}

describe('<mfp-select>', () => {
    it('renders with options forwarded into the inner select', async () => {
        const el = await fixture<MfpSelect>(html`
            <mfp-select label="Color">
                <option value="red">Red</option>
                <option value="green">Green</option>
                <option value="blue">Blue</option>
            </mfp-select>
        `);
        await el.updateComplete;
        const innerSelect = el.shadowRoot!.querySelector('select')!;
        const options = innerSelect.querySelectorAll('option[data-mfp-cloned]');
        expect(options.length).to.equal(3);
        expect(options[0]!.getAttribute('value')).to.equal('red');
    });

    it('keeps the placeholder option when slotted options change', async () => {
        const el = await fixture<MfpSelect>(html`
            <mfp-select placeholder="Pick one…">
                <option value="a">A</option>
            </mfp-select>
        `);
        await el.updateComplete;
        const innerSelect = el.shadowRoot!.querySelector('select')!;
        expect(innerSelect.querySelector('option[data-mfp-placeholder]')).to.exist;
        expect(innerSelect.querySelectorAll('option[data-mfp-cloned]').length).to.equal(1);
    });

    it('survives a re-render after slot change (regression for Lit marker wipe)', async () => {
        // Regression: an earlier version used `select.textContent = ''` to clear
        // the inner select, which removed Lit's invisible ChildPart marker
        // comment nodes for the conditional placeholder template. The next time
        // Lit re-rendered (e.g., when a consumer updated `value` via Angular's
        // ControlValueAccessor or Vue's v-model), it crashed looking for its
        // markers. Lock that down by exercising the re-render path.
        const el = await fixture<MfpSelect>(html`
            <mfp-select placeholder="Pick one…">
                <option value="a">A</option>
                <option value="b">B</option>
            </mfp-select>
        `);
        await el.updateComplete;

        // Trigger Lit re-render after the initial slot change happened.
        el.value = 'b';
        await el.updateComplete;
        el.label = 'Changed label';
        await el.updateComplete;

        // If the markers were wiped, one of the above awaits would have thrown.
        // Also assert end state is sane.
        const innerSelect = el.shadowRoot!.querySelector('select')!;
        expect(innerSelect.value).to.equal('b');
        expect(innerSelect.querySelectorAll('option[data-mfp-cloned]').length).to.equal(2);
    });

    it('submits the selected value to a form', async () => {
        const form = await fixture<HTMLFormElement>(html`
            <form>
                <mfp-select name="color" .value=${'green'}>
                    <option value="red">Red</option>
                    <option value="green">Green</option>
                </mfp-select>
            </form>
        `);
        await form.querySelector<MfpSelect>('mfp-select')!.updateComplete;
        const fd = new FormData(form);
        expect(fd.get('color')).to.equal('green');
    });

    it('reports invalid when required and empty', async () => {
        const el = await fixture<MfpSelect>(html`
            <mfp-select required placeholder="Pick one…">
                <option value="a">A</option>
            </mfp-select>
        `);
        await el.updateComplete;
        expect(el.checkValidity()).to.equal(false);
        el.value = 'a';
        await el.updateComplete;
        expect(el.checkValidity()).to.equal(true);
    });
});

describe('<mfp-select> keyboard', () => {
    // The native <select> handles its own keys; this checks it is reachable and named.
    it('Tab reaches the native select, which is labelled', async () => {
        const wrapper = await fixture<HTMLDivElement>(html`
            <div>
                <button id="before">Before</button>
                <mfp-select label="Color">
                    <option value="red">Red</option>
                    <option value="green">Green</option>
                </mfp-select>
            </div>
        `);
        const el = wrapper.querySelector<MfpSelect>('mfp-select')!;
        await el.updateComplete;
        wrapper.querySelector<HTMLButtonElement>('#before')!.focus();
        await sendKeys({ press: 'Tab' });
        const select = el.shadowRoot!.querySelector('select')!;
        expectFocused(select, el.shadowRoot!);
        expect(select.labels[0]?.textContent?.trim()).to.equal('Color');
    });
});

describe('<mfp-select> accessibility', () => {
    it('passes axe with a label, placeholder and hint', async () => {
        const el = await fixture<MfpSelect>(html`
            <mfp-select label="Color" placeholder="Choose one" hint="Used for your avatar">
                <option value="red">Red</option>
                <option value="blue">Blue</option>
            </mfp-select>
        `);
        await el.updateComplete;
        await expect(el).to.be.accessible();
    });

    it('passes axe with an error', async () => {
        const el = await fixture<MfpSelect>(html`
            <mfp-select label="Color" required error="Pick a color">
                <option value="red">Red</option>
            </mfp-select>
        `);
        await el.updateComplete;
        await expect(el).to.be.accessible();
    });
});

describe('<mfp-select> form reset and fieldset', () => {
    it('form.reset() restores the starting value and the submitted value', async () => {
        const form = await fixture<HTMLFormElement>(html`
            <form>
                <mfp-select name="color" value="green" label="Color">
                    <option value="red">Red</option>
                    <option value="green">Green</option>
                </mfp-select>
            </form>
        `);
        const el = form.querySelector<MfpSelect>('mfp-select')!;
        await el.updateComplete;
        const select = el.shadowRoot!.querySelector('select')!;
        select.value = 'red';
        select.dispatchEvent(new Event('change'));
        await el.updateComplete;
        expect(new FormData(form).get('color')).to.equal('red');

        form.reset();
        await el.updateComplete;
        expect(el.value).to.equal('green');
        expect(select.value).to.equal('green');
        expect(new FormData(form).get('color')).to.equal('green');
    });

    it('a disabled fieldset disables the inner select without setting disabled', async () => {
        const form = await fixture<HTMLFormElement>(html`
            <form>
                <fieldset disabled>
                    <mfp-select label="Color"><option value="red">Red</option></mfp-select>
                </fieldset>
            </form>
        `);
        const fieldset = form.querySelector('fieldset')!;
        const el = form.querySelector<MfpSelect>('mfp-select')!;
        await el.updateComplete;
        const select = el.shadowRoot!.querySelector('select')!;
        expect(select.disabled).to.equal(true);
        expect(el.disabled).to.equal(false);

        fieldset.disabled = false;
        await el.updateComplete;
        expect(select.disabled).to.equal(false);
    });
});

describe('<mfp-select> constraint validation', () => {
    it('reportValidity() moves focus to the inner select when invalid', async () => {
        const el = await fixture<MfpSelect>(html`
            <mfp-select label="Color" required placeholder="Pick one">
                <option value="red">Red</option>
            </mfp-select>
        `);
        await el.updateComplete;
        expect(el.reportValidity()).to.equal(false);
        const select = el.shadowRoot!.querySelector('select')!;
        expect(el.shadowRoot!.activeElement === select, 'inner select focused').to.equal(true);
    });
});
