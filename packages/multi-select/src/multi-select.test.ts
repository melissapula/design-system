import { expect, fixture, html, oneEvent } from '@open-wc/testing';
import { sendKeys } from '@web/test-runner-commands';
import './multi-select.js';
import type { MfpMultiSelect } from './multi-select.js';

const frameworks = html`
    <mfp-multi-select label="Frameworks" name="frameworks">
        <option value="lit">Lit</option>
        <option value="vue">Vue</option>
        <option value="angular" disabled>Angular</option>
        <option value="react">React</option>
    </mfp-multi-select>
`;

function trigger(el: MfpMultiSelect): HTMLButtonElement {
    return el.shadowRoot!.querySelector('.trigger')!;
}

function listbox(el: MfpMultiSelect): HTMLElement | null {
    return el.shadowRoot!.querySelector('[role="listbox"]');
}

function options(el: MfpMultiSelect): HTMLElement[] {
    return [...el.shadowRoot!.querySelectorAll<HTMLElement>('[role="option"]')];
}

function optionAt(el: MfpMultiSelect, index: number): HTMLElement {
    const option = options(el)[index];
    if (!option) throw new Error(`no option at index ${index}`);
    return option;
}

function activeOption(el: MfpMultiSelect): HTMLElement | null {
    const id = listbox(el)?.getAttribute('aria-activedescendant');
    return id ? el.shadowRoot!.getElementById(id) : null;
}

function chipLabels(el: MfpMultiSelect): string[] {
    return [...el.shadowRoot!.querySelectorAll('.chip-label')].map((c) => c.textContent!.trim());
}

async function open(el: MfpMultiSelect) {
    trigger(el).click();
    await el.updateComplete;
}

describe('<mfp-multi-select>', () => {
    it('lists the slotted options when opened', async () => {
        const el = await fixture<MfpMultiSelect>(frameworks);
        expect(listbox(el)).to.equal(null);
        await open(el);
        expect(trigger(el).getAttribute('aria-expanded')).to.equal('true');
        expect(listbox(el)!.getAttribute('aria-multiselectable')).to.equal('true');
        expect(options(el).map((o) => o.textContent!.trim())).to.deep.equal([
            'Lit',
            'Vue',
            'Angular',
            'React',
        ]);
        expect(optionAt(el, 2).getAttribute('aria-disabled')).to.equal('true');
    });

    it('starts with the options marked selected', async () => {
        const el = await fixture<MfpMultiSelect>(html`
            <mfp-multi-select label="Frameworks">
                <option value="lit" selected>Lit</option>
                <option value="vue">Vue</option>
                <option value="react" selected>React</option>
            </mfp-multi-select>
        `);
        expect(el.value).to.deep.equal(['lit', 'react']);
        expect(chipLabels(el)).to.deep.equal(['Lit', 'React']);
    });

    it('an explicit value wins over the options marked selected', async () => {
        const el = await fixture<MfpMultiSelect>(html`
            <mfp-multi-select label="Frameworks" .value=${['vue']}>
                <option value="lit" selected>Lit</option>
                <option value="vue">Vue</option>
            </mfp-multi-select>
        `);
        expect(el.value).to.deep.equal(['vue']);
    });

    it('clicking options adds and removes values and fires change', async () => {
        const el = await fixture<MfpMultiSelect>(frameworks);
        await open(el);

        setTimeout(() => optionAt(el, 1).click());
        const added = await oneEvent(el, 'change');
        expect(added.detail.value).to.deep.equal(['vue']);
        await el.updateComplete;
        expect(optionAt(el, 1).getAttribute('aria-selected')).to.equal('true');
        expect(chipLabels(el)).to.deep.equal(['Vue']);
        expect(listbox(el), 'list stays open for more picks').to.not.equal(null);

        setTimeout(() => optionAt(el, 1).click());
        const removed = await oneEvent(el, 'change');
        expect(removed.detail.value).to.deep.equal([]);
    });

    it('ignores clicks on a disabled option', async () => {
        const el = await fixture<MfpMultiSelect>(frameworks);
        await open(el);
        optionAt(el, 2).click();
        await el.updateComplete;
        expect(el.value).to.deep.equal([]);
    });

    it('the keyboard opens the list, skips disabled options and toggles', async () => {
        const el = await fixture<MfpMultiSelect>(frameworks);
        trigger(el).focus();
        await sendKeys({ press: 'ArrowDown' });
        await el.updateComplete;
        expect(listbox(el), 'ArrowDown opens').to.not.equal(null);
        expect(el.shadowRoot!.activeElement === listbox(el), 'listbox has focus').to.equal(true);
        expect(activeOption(el)?.textContent!.trim()).to.equal('Lit');

        await sendKeys({ press: 'ArrowDown' });
        await sendKeys({ press: 'ArrowDown' });
        await el.updateComplete;
        expect(activeOption(el)?.textContent!.trim(), 'Angular is skipped').to.equal('React');

        await sendKeys({ press: 'Space' });
        await sendKeys({ press: 'Home' });
        await sendKeys({ press: 'Enter' });
        await el.updateComplete;
        expect(el.value).to.deep.equal(['react', 'lit']);

        await sendKeys({ press: 'End' });
        await el.updateComplete;
        expect(activeOption(el)?.textContent!.trim()).to.equal('React');
    });

    it('Escape closes the list and returns focus to the trigger', async () => {
        const el = await fixture<MfpMultiSelect>(frameworks);
        await open(el);
        await sendKeys({ press: 'Escape' });
        await el.updateComplete;
        expect(listbox(el)).to.equal(null);
        expect(el.shadowRoot!.activeElement === trigger(el), 'trigger has focus').to.equal(true);
    });

    it('closes when the user clicks outside', async () => {
        const el = await fixture<MfpMultiSelect>(frameworks);
        await open(el);
        document.body.click();
        await el.updateComplete;
        expect(listbox(el)).to.equal(null);
    });

    it('closes when focus leaves the component', async () => {
        const wrapper = await fixture<HTMLDivElement>(html`
            <div>
                ${frameworks}
                <button id="after">After</button>
            </div>
        `);
        const el = wrapper.querySelector('mfp-multi-select')!;
        await open(el);
        wrapper.querySelector<HTMLButtonElement>('#after')!.focus();
        await el.updateComplete;
        expect(listbox(el)).to.equal(null);
    });

    it('a chip remove button drops its value, fires change and keeps focus nearby', async () => {
        const el = await fixture<MfpMultiSelect>(frameworks);
        el.value = ['lit', 'vue'];
        await el.updateComplete;
        const remove = el.shadowRoot!.querySelector<HTMLButtonElement>(
            '[aria-label="Remove Lit"]',
        )!;
        setTimeout(() => remove.click());
        const ev = await oneEvent(el, 'change');
        expect(ev.detail.value).to.deep.equal(['vue']);
        await el.updateComplete;
        await el.updateComplete;
        expect(chipLabels(el)).to.deep.equal(['Vue']);
        expect(listbox(el), 'removing does not open the list').to.equal(null);
        const focused = el.shadowRoot!.activeElement;
        expect(focused?.getAttribute('aria-label')).to.equal('Remove Vue');
    });

    it('submits one entry per selected value', async () => {
        const form = await fixture<HTMLFormElement>(html`<form>${frameworks}</form>`);
        const el = form.querySelector('mfp-multi-select')!;
        el.value = ['lit', 'react'];
        await el.updateComplete;
        expect(new FormData(form).getAll('frameworks')).to.deep.equal(['lit', 'react']);
        el.value = [];
        await el.updateComplete;
        expect(new FormData(form).getAll('frameworks')).to.deep.equal([]);
    });

    it('reports invalid when required and empty', async () => {
        const el = await fixture<MfpMultiSelect>(html`
            <mfp-multi-select label="Frameworks" required>
                <option value="lit">Lit</option>
            </mfp-multi-select>
        `);
        expect(el.checkValidity()).to.equal(false);
        el.value = ['lit'];
        await el.updateComplete;
        expect(el.checkValidity()).to.equal(true);
    });

    it('an error message makes it invalid and is announced', async () => {
        const el = await fixture<MfpMultiSelect>(html`
            <mfp-multi-select label="Frameworks" error="Pick fewer">
                <option value="lit">Lit</option>
            </mfp-multi-select>
        `);
        expect(el.checkValidity()).to.equal(false);
        const error = el.shadowRoot!.querySelector('[part="error"]')!;
        expect(error.getAttribute('role')).to.equal('alert');
        expect(trigger(el).getAttribute('aria-describedby')).to.equal(error.id);
    });

    it('form.reset() restores the starting value', async () => {
        const form = await fixture<HTMLFormElement>(html`
            <form>
                <mfp-multi-select label="Frameworks" name="frameworks">
                    <option value="lit" selected>Lit</option>
                    <option value="vue">Vue</option>
                </mfp-multi-select>
            </form>
        `);
        const el = form.querySelector('mfp-multi-select')!;
        el.value = ['vue'];
        await el.updateComplete;
        form.reset();
        await el.updateComplete;
        expect(el.value).to.deep.equal(['lit']);
        expect(new FormData(form).getAll('frameworks')).to.deep.equal(['lit']);
    });

    it('a disabled fieldset disables the trigger and chips without setting disabled', async () => {
        const fieldset = await fixture<HTMLFieldSetElement>(html`
            <fieldset disabled>
                <mfp-multi-select label="Frameworks">
                    <option value="lit" selected>Lit</option>
                </mfp-multi-select>
            </fieldset>
        `);
        const el = fieldset.querySelector('mfp-multi-select')!;
        await el.updateComplete;
        expect(el.disabled).to.equal(false);
        expect(trigger(el).disabled).to.equal(true);
        expect(el.shadowRoot!.querySelector<HTMLButtonElement>('.chip-remove')!.disabled).to.equal(
            true,
        );
        el.show();
        await el.updateComplete;
        expect(listbox(el)).to.equal(null);
    });

    it('focus() moves focus to the trigger', async () => {
        const el = await fixture<MfpMultiSelect>(frameworks);
        el.focus();
        expect(el.shadowRoot!.activeElement === trigger(el), 'trigger has focus').to.equal(true);
    });

    it('passes axe closed, with a selection and a hint', async () => {
        const el = await fixture<MfpMultiSelect>(html`
            <mfp-multi-select label="Frameworks" hint="Pick any">
                <option value="lit" selected>Lit</option>
                <option value="vue">Vue</option>
            </mfp-multi-select>
        `);
        await expect(el).to.be.accessible();
    });

    it('passes axe open', async () => {
        const el = await fixture<MfpMultiSelect>(frameworks);
        el.value = ['lit'];
        await open(el);
        await expect(el).to.be.accessible();
    });

    it('takes its accessible name from aria-label when there is no label', async () => {
        const el = await fixture<MfpMultiSelect>(html`
            <mfp-multi-select aria-label="Tags">
                <option value="a">A</option>
            </mfp-multi-select>
        `);
        expect(trigger(el).getAttribute('aria-label')).to.equal('Tags');
        await open(el);
        expect(listbox(el)!.getAttribute('aria-label')).to.equal('Tags');
    });
});
