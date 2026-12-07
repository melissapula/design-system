import { expect, fixture, html, oneEvent } from '@open-wc/testing';
import { sendKeys } from '@web/test-runner-commands';
import './stepper.js';
import type { MfpStep, MfpStepper } from './stepper.js';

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

describe('<mfp-stepper>', () => {
    async function setup(current = 1) {
        return fixture<MfpStepper>(html`
            <mfp-stepper current=${current}>
                <mfp-step label="One"></mfp-step>
                <mfp-step label="Two"></mfp-step>
                <mfp-step label="Three"></mfp-step>
                <mfp-step label="Four"></mfp-step>
            </mfp-stepper>
        `);
    }

    it('derives each step status from current index', async () => {
        const el = await setup(1);
        await el.updateComplete;
        const steps = el.querySelectorAll<MfpStep>('mfp-step');
        expect(steps[0]!.status).to.equal('completed');
        expect(steps[1]!.status).to.equal('current');
        expect(steps[2]!.status).to.equal('pending');
        expect(steps[3]!.status).to.equal('pending');
    });

    it('updates statuses when current changes', async () => {
        const el = await setup(0);
        await el.updateComplete;
        el.current = 3;
        await el.updateComplete;
        const steps = el.querySelectorAll<MfpStep>('mfp-step');
        expect(steps[0]!.status).to.equal('completed');
        expect(steps[1]!.status).to.equal('completed');
        expect(steps[2]!.status).to.equal('completed');
        expect(steps[3]!.status).to.equal('current');
    });

    it('a step with [error] overrides derived status', async () => {
        const el = await fixture<MfpStepper>(html`
            <mfp-stepper current="1">
                <mfp-step label="A"></mfp-step>
                <mfp-step label="B" error></mfp-step>
                <mfp-step label="C"></mfp-step>
            </mfp-stepper>
        `);
        await el.updateComplete;
        const steps = el.querySelectorAll<MfpStep>('mfp-step');
        expect(steps[1]!.status).to.equal('error');
    });

    it('marks the last step with data-last to hide its connector', async () => {
        const el = await setup(0);
        await el.updateComplete;
        const steps = el.querySelectorAll<MfpStep>('mfp-step');
        expect(steps[0]!.hasAttribute('data-last')).to.equal(false);
        expect(steps[3]!.hasAttribute('data-last')).to.equal(true);
    });

    it('does NOT fire step-click when not clickable', async () => {
        const el = await setup(1);
        await el.updateComplete;
        let fired = 0;
        el.addEventListener('step-click', () => fired++);
        const row = el.querySelector<MfpStep>('mfp-step')!.shadowRoot!.querySelector('.row');
        (row as HTMLElement).click();
        expect(fired).to.equal(0);
    });

    it('fires step-click with detail.index when clickable', async () => {
        const el = await fixture<MfpStepper>(html`
            <mfp-stepper current="1" clickable>
                <mfp-step label="One"></mfp-step>
                <mfp-step label="Two"></mfp-step>
                <mfp-step label="Three"></mfp-step>
            </mfp-stepper>
        `);
        await el.updateComplete;
        let clickedIndex = -1;
        el.addEventListener('step-click', (e) => {
            clickedIndex = (e as CustomEvent).detail.index;
        });
        const thirdStep = el.querySelectorAll<MfpStep>('mfp-step')[2]!;
        const row = thirdStep.shadowRoot!.querySelector('.row') as HTMLElement;
        row.click();
        expect(clickedIndex).to.equal(2);
    });

    it('propagates orientation to children', async () => {
        const el = await fixture<MfpStepper>(html`
            <mfp-stepper orientation="vertical" current="0">
                <mfp-step label="One"></mfp-step>
                <mfp-step label="Two"></mfp-step>
            </mfp-stepper>
        `);
        await el.updateComplete;
        const steps = el.querySelectorAll<MfpStep>('mfp-step');
        expect(steps[0]!.orientation).to.equal('vertical');
        expect(steps[1]!.orientation).to.equal('vertical');
    });

    it('marks the current step with aria-current="step"', async () => {
        const el = await setup(2);
        await el.updateComplete;
        const steps = el.querySelectorAll<MfpStep>('mfp-step');
        const currentRow = steps[2]!.shadowRoot!.querySelector('.row');
        expect(currentRow?.getAttribute('aria-current')).to.equal('step');
        const otherRow = steps[0]!.shadowRoot!.querySelector('.row');
        expect(otherRow?.getAttribute('aria-current')).to.equal(null);
    });
});

describe('<mfp-stepper> keyboard', () => {
    async function setup() {
        const wrapper = await fixture<HTMLDivElement>(html`
            <div>
                <button id="before">Before</button>
                <mfp-stepper current="0" clickable>
                    <mfp-step label="One"></mfp-step>
                    <mfp-step label="Two"></mfp-step>
                    <mfp-step label="Three"></mfp-step>
                </mfp-stepper>
            </div>
        `);
        const el = wrapper.querySelector<MfpStepper>('mfp-stepper')!;
        await el.updateComplete;
        const steps = [...el.querySelectorAll<MfpStep>('mfp-step')];
        await Promise.all(steps.map((s) => s.updateComplete));
        wrapper.querySelector<HTMLButtonElement>('#before')!.focus();
        return { el, steps };
    }

    /** Press Tab `count` times from the button before the stepper. */
    async function tabTimes(count: number) {
        for (let i = 0; i < count; i++) await sendKeys({ press: 'Tab' });
    }

    it('Tab moves through clickable steps in order', async () => {
        const { steps } = await setup();
        await tabTimes(1);
        expectFocused(steps[0]);
        await tabTimes(1);
        expectFocused(steps[1]);
    });

    it('Enter on a focused step fires step-click with its index', async () => {
        const { el } = await setup();
        await tabTimes(3);
        const clicked = oneEvent(el, 'step-click');
        await sendKeys({ press: 'Enter' });
        const event = (await clicked) as CustomEvent<{ index: number }>;
        expect(event.detail.index).to.equal(2);
    });

    it('Space on a focused step fires step-click with its index', async () => {
        const { el } = await setup();
        await tabTimes(2);
        const clicked = oneEvent(el, 'step-click');
        await sendKeys({ press: 'Space' });
        const event = (await clicked) as CustomEvent<{ index: number }>;
        expect(event.detail.index).to.equal(1);
    });
});

describe('<mfp-stepper> status', () => {
    it('updates a step to error when error is set after mount, and back when cleared', async () => {
        const el = await fixture<MfpStepper>(html`
            <mfp-stepper current="1">
                <mfp-step label="A"></mfp-step>
                <mfp-step label="B"></mfp-step>
                <mfp-step label="C"></mfp-step>
            </mfp-stepper>
        `);
        await el.updateComplete;
        const steps = el.querySelectorAll<MfpStep>('mfp-step');
        steps[0]!.error = true;
        await steps[0]!.updateComplete;
        expect(steps[0]!.status).to.equal('error');

        steps[0]!.error = false;
        await steps[0]!.updateComplete;
        expect(steps[0]!.status).to.equal('completed');
    });

    it('puts the status in text, not in an aria-label on a generic element', async () => {
        const el = await fixture<MfpStepper>(html`
            <mfp-stepper current="1">
                <mfp-step label="Account"></mfp-step>
                <mfp-step label="Payment"></mfp-step>
                <mfp-step label="Confirm" error></mfp-step>
            </mfp-stepper>
        `);
        await el.updateComplete;
        const steps = [...el.querySelectorAll<MfpStep>('mfp-step')];
        await Promise.all(steps.map((s) => s.updateComplete));
        const rows = steps.map((s) => s.shadowRoot!.querySelector('.row')!);
        for (const row of rows) expect(row.hasAttribute('aria-label')).to.equal(false);
        const text = rows.map((row) => row.textContent!.replace(/\s+/g, ' ').trim());
        expect(text[0]).to.include('Account').and.include('completed');
        expect(text[1]).to.include('Payment').and.include('in progress');
        expect(text[2]).to.include('Confirm').and.include('error');
    });

    it('updates the status text when error changes after mount', async () => {
        const el = await fixture<MfpStepper>(html`
            <mfp-stepper current="0">
                <mfp-step label="A"></mfp-step>
                <mfp-step label="B"></mfp-step>
            </mfp-stepper>
        `);
        await el.updateComplete;
        const step = el.querySelectorAll<MfpStep>('mfp-step')[1]!;
        step.error = true;
        await step.updateComplete;
        expect(step.shadowRoot!.querySelector('.row')!.textContent).to.include('error');
    });
});

describe('<mfp-stepper> accessibility', () => {
    for (const orientation of ['horizontal', 'vertical']) {
        it(`passes axe ${orientation} and not clickable, with an error step`, async () => {
            const el = await fixture<MfpStepper>(html`
                <mfp-stepper current="1" orientation=${orientation}>
                    <mfp-step label="Account" description="Your details"></mfp-step>
                    <mfp-step label="Payment"></mfp-step>
                    <mfp-step label="Confirm" error></mfp-step>
                </mfp-stepper>
            `);
            await el.updateComplete;
            await expect(el).to.be.accessible();
        });
    }

    for (const orientation of ['horizontal', 'vertical']) {
        it(`passes axe ${orientation} and clickable, with an error step`, async () => {
            const el = await fixture<MfpStepper>(html`
                <mfp-stepper current="1" orientation=${orientation} clickable>
                    <mfp-step label="Account" description="Your details"></mfp-step>
                    <mfp-step label="Payment" error></mfp-step>
                    <mfp-step label="Confirm"></mfp-step>
                </mfp-stepper>
            `);
            await el.updateComplete;
            await expect(el).to.be.accessible();
        });
    }
});
