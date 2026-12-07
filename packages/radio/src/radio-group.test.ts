import { expect, fixture, html } from '@open-wc/testing';
import { sendKeys } from '@web/test-runner-commands';
import './radio.js';
import './radio-group.js';
import type { MfpRadio } from './radio.js';
import type { MfpRadioGroup } from './radio-group.js';

/** Short label for an element, for failure messages. */
function nameOf(node: Element | null | undefined): string {
    if (!node) return 'nothing';
    const id = node.id ? `#${node.id}` : '';
    const value = node.getAttribute('value');
    return `<${node.tagName.toLowerCase()}${id}${value ? ` value=${value}` : ''}>`;
}

/**
 * Assert which radio has focus. Focus sits on the native input inside the
 * radio's shadow root, so the document reports the `<mfp-radio>` host.
 * Compares by identity, but fails with element names: chai stalls formatting
 * Lit elements in a failed equal.
 */
function expectFocused(expected: Element | null | undefined) {
    const actual = document.activeElement;
    expect(
        actual === expected,
        `expected focus on ${nameOf(expected)}, got ${nameOf(actual)}`,
    ).to.equal(true);
}

function checkedValues(group: MfpRadioGroup): string[] {
    return [...group.querySelectorAll<MfpRadio>('mfp-radio')]
        .filter((r) => r.checked)
        .map((r) => r.value);
}

async function setup() {
    const wrapper = await fixture<HTMLDivElement>(html`
        <div>
            <button id="before">Before</button>
            <mfp-radio-group name="size" label="Size">
                <mfp-radio value="sm" label="Small"></mfp-radio>
                <mfp-radio value="md" label="Medium"></mfp-radio>
                <mfp-radio value="lg" label="Large" disabled></mfp-radio>
                <mfp-radio value="xl" label="Extra large"></mfp-radio>
            </mfp-radio-group>
            <button id="after">After</button>
        </div>
    `);
    const group = wrapper.querySelector<MfpRadioGroup>('mfp-radio-group')!;
    await group.updateComplete;
    const radios = [...group.querySelectorAll<MfpRadio>('mfp-radio')];
    await Promise.all(radios.map((r) => r.updateComplete));
    return { wrapper, group, radios };
}

async function tabIntoGroup(wrapper: HTMLElement) {
    wrapper.querySelector<HTMLButtonElement>('#before')!.focus();
    await sendKeys({ press: 'Tab' });
}

describe('<mfp-radio-group>', () => {
    it('exposes role="radiogroup" named by its label', async () => {
        const { group } = await setup();
        const radiogroup = group.shadowRoot!.querySelector('[role="radiogroup"]')!;
        expect(radiogroup).to.exist;
        const labelId = radiogroup.getAttribute('aria-labelledby')!;
        expect(group.shadowRoot!.getElementById(labelId)!.textContent!.trim()).to.equal('Size');
    });

    it('checks the radio whose value matches the group value', async () => {
        const { group } = await setup();
        group.value = 'md';
        await group.updateComplete;
        expect(checkedValues(group)).to.deep.equal(['md']);
    });

    it('adopts the value of a radio that starts checked', async () => {
        const group = await fixture<MfpRadioGroup>(html`
            <mfp-radio-group label="Size">
                <mfp-radio value="sm" label="Small"></mfp-radio>
                <mfp-radio value="md" label="Medium" checked></mfp-radio>
            </mfp-radio-group>
        `);
        await group.updateComplete;
        expect(group.value).to.equal('md');
    });

    it('clicking a radio checks it, unchecks the rest and fires change once', async () => {
        const { group, radios } = await setup();
        const values: string[] = [];
        group.addEventListener('change', (e) =>
            values.push((e as CustomEvent<{ value: string }>).detail.value),
        );
        radios[1]!.shadowRoot!.querySelector('input')!.click();
        await group.updateComplete;
        expect(group.value).to.equal('md');
        expect(checkedValues(group)).to.deep.equal(['md']);
        expect(values).to.deep.equal(['md']);
    });

    it('submits its value to the form under its name', async () => {
        const form = await fixture<HTMLFormElement>(html`
            <form>
                <mfp-radio-group name="size" label="Size" value="lg">
                    <mfp-radio name="size" value="sm" label="Small"></mfp-radio>
                    <mfp-radio name="size" value="lg" label="Large"></mfp-radio>
                </mfp-radio-group>
            </form>
        `);
        const group = form.querySelector<MfpRadioGroup>('mfp-radio-group')!;
        await group.updateComplete;
        const fd = new FormData(form);
        expect(fd.getAll('size')).to.deep.equal(['lg']);
    });

    it('is invalid while required and empty, valid once a value is chosen', async () => {
        const group = await fixture<MfpRadioGroup>(html`
            <mfp-radio-group name="size" label="Size" required>
                <mfp-radio value="sm" label="Small"></mfp-radio>
            </mfp-radio-group>
        `);
        await group.updateComplete;
        expect(group.checkValidity()).to.equal(false);
        group.value = 'sm';
        await group.updateComplete;
        expect(group.checkValidity()).to.equal(true);
    });

    it('disabling the group disables every radio without changing their own disabled', async () => {
        const { group, radios } = await setup();
        group.disabled = true;
        await group.updateComplete;
        await Promise.all(radios.map((r) => r.updateComplete));
        const inputs = radios.map((r) => r.shadowRoot!.querySelector('input')!);
        expect(inputs.map((i) => i.disabled)).to.deep.equal([true, true, true, true]);
        expect(radios.map((r) => r.disabled)).to.deep.equal([false, false, true, false]);
        group.disabled = false;
        await group.updateComplete;
        await Promise.all(radios.map((r) => r.updateComplete));
        expect(inputs.map((i) => i.disabled)).to.deep.equal([false, false, true, false]);
    });
});

describe('<mfp-radio-group> focus()', () => {
    it('focuses the checked radio', async () => {
        const { group, radios } = await setup();
        group.value = 'xl';
        await group.updateComplete;
        group.focus();
        expectFocused(radios[3]);
    });

    it('focuses the first enabled radio when nothing is checked', async () => {
        const { group, radios } = await setup();
        group.focus();
        expectFocused(radios[0]);
    });

    it('does nothing when the group is disabled', async () => {
        const { group } = await setup();
        group.disabled = true;
        await group.updateComplete;
        group.focus();
        expectFocused(document.body);
    });
});

describe('<mfp-radio-group> keyboard', () => {
    it('is one Tab stop: Tab enters on the first radio and the next Tab leaves', async () => {
        const { wrapper, radios } = await setup();
        await tabIntoGroup(wrapper);
        expectFocused(radios[0]);
        await sendKeys({ press: 'Tab' });
        expectFocused(wrapper.querySelector('#after'));
    });

    it('Tab enters on the checked radio when there is one', async () => {
        const { wrapper, group, radios } = await setup();
        group.value = 'xl';
        await group.updateComplete;
        await Promise.all(radios.map((r) => r.updateComplete));
        await tabIntoGroup(wrapper);
        expectFocused(radios[3]);
    });

    it('ArrowDown and ArrowRight move focus and check the next radio', async () => {
        const { wrapper, group, radios } = await setup();
        await tabIntoGroup(wrapper);
        await sendKeys({ press: 'ArrowDown' });
        await group.updateComplete;
        expectFocused(radios[1]);
        expect(checkedValues(group)).to.deep.equal(['md']);
        await sendKeys({ press: 'ArrowRight' });
        await group.updateComplete;
        expectFocused(radios[3]);
        expect(checkedValues(group)).to.deep.equal(['xl']);
    });

    it('skips disabled radios and wraps in both directions', async () => {
        const { wrapper, group, radios } = await setup();
        await tabIntoGroup(wrapper);
        await sendKeys({ press: 'ArrowUp' });
        await group.updateComplete;
        expectFocused(radios[3]);
        expect(group.value).to.equal('xl');
        await sendKeys({ press: 'ArrowLeft' });
        await group.updateComplete;
        expectFocused(radios[1]);
        expect(group.value).to.equal('md');
        await sendKeys({ press: 'ArrowRight' });
        await sendKeys({ press: 'ArrowDown' });
        await group.updateComplete;
        expectFocused(radios[0]);
        expect(group.value).to.equal('sm');
    });

    it('Home and End jump to the first and last enabled radio', async () => {
        const { wrapper, group, radios } = await setup();
        await tabIntoGroup(wrapper);
        await sendKeys({ press: 'End' });
        await group.updateComplete;
        expectFocused(radios[3]);
        await sendKeys({ press: 'Home' });
        await group.updateComplete;
        expectFocused(radios[0]);
        expect(group.value).to.equal('sm');
    });

    it('Space checks the focused radio when nothing is checked', async () => {
        const { wrapper, group } = await setup();
        await tabIntoGroup(wrapper);
        await sendKeys({ press: 'Space' });
        await group.updateComplete;
        expect(group.value).to.equal('sm');
    });

    it('fires change once per arrow key', async () => {
        const { wrapper, group } = await setup();
        const values: string[] = [];
        group.addEventListener('change', (e) =>
            values.push((e as CustomEvent<{ value: string }>).detail.value),
        );
        await tabIntoGroup(wrapper);
        await sendKeys({ press: 'ArrowDown' });
        await sendKeys({ press: 'ArrowDown' });
        await group.updateComplete;
        expect(values).to.deep.equal(['md', 'xl']);
    });

    it('a disabled group is skipped by Tab', async () => {
        const { wrapper, group } = await setup();
        group.disabled = true;
        await group.updateComplete;
        await Promise.all(
            [...group.querySelectorAll<MfpRadio>('mfp-radio')].map((r) => r.updateComplete),
        );
        await tabIntoGroup(wrapper);
        expectFocused(wrapper.querySelector('#after'));
    });

    it('tells each radio its position in the set', async () => {
        const { radios } = await setup();
        const inputs = radios.map((r) => r.shadowRoot!.querySelector('input')!);
        expect(inputs.map((i) => i.getAttribute('aria-posinset'))).to.deep.equal([
            '1',
            '2',
            '3',
            '4',
        ]);
        expect(inputs.map((i) => i.getAttribute('aria-setsize'))).to.deep.equal([
            '4',
            '4',
            '4',
            '4',
        ]);
    });
});

describe('<mfp-radio-group> form reset and fieldset', () => {
    async function setupForm(disabled = false) {
        const form = await fixture<HTMLFormElement>(html`
            <form>
                <fieldset ?disabled=${disabled}>
                    <mfp-radio-group name="size" label="Size">
                        <mfp-radio value="sm" label="Small"></mfp-radio>
                        <mfp-radio value="md" label="Medium" checked></mfp-radio>
                        <mfp-radio value="lg" label="Large"></mfp-radio>
                    </mfp-radio-group>
                </fieldset>
            </form>
        `);
        const group = form.querySelector<MfpRadioGroup>('mfp-radio-group')!;
        await group.updateComplete;
        const radios = [...group.querySelectorAll<MfpRadio>('mfp-radio')];
        await Promise.all(radios.map((r) => r.updateComplete));
        return { form, group, radios };
    }

    it('form.reset() restores the radio that started checked and the submitted value', async () => {
        const { form, group, radios } = await setupForm();
        radios[2]!.shadowRoot!.querySelector('input')!.click();
        await group.updateComplete;
        expect(new FormData(form).get('size')).to.equal('lg');

        form.reset();
        await group.updateComplete;
        await Promise.all(radios.map((r) => r.updateComplete));
        expect(group.value).to.equal('md');
        expect(checkedValues(group)).to.deep.equal(['md']);
        expect(radios.map((r) => r.shadowRoot!.querySelector('input')!.checked)).to.deep.equal([
            false,
            true,
            false,
        ]);
        expect(new FormData(form).get('size')).to.equal('md');
    });

    it('a disabled fieldset disables every radio and blocks arrow keys without setting disabled', async () => {
        const { form, group, radios } = await setupForm(true);
        const inputs = radios.map((r) => r.shadowRoot!.querySelector('input')!);
        expect(inputs.map((i) => i.disabled)).to.deep.equal([true, true, true]);
        expect(group.disabled).to.equal(false);
        expect(radios.map((r) => r.disabled)).to.deep.equal([false, false, false]);
        expect(
            group.shadowRoot!.querySelector('[role="radiogroup"]')!.getAttribute('aria-disabled'),
        ).to.equal('true');

        // A keydown reaching the group while fieldset-disabled must not change the value.
        radios[1]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
        await group.updateComplete;
        expect(group.value).to.equal('md');

        form.querySelector('fieldset')!.disabled = false;
        await group.updateComplete;
        await Promise.all(radios.map((r) => r.updateComplete));
        expect(inputs.map((i) => i.disabled)).to.deep.equal([false, false, false]);
    });
});

describe('<mfp-radio-group> accessibility', () => {
    it('passes axe with one checked and one disabled radio', async () => {
        const { group } = await setup();
        group.value = 'md';
        await group.updateComplete;
        await expect(group).to.be.accessible();
    });
});
