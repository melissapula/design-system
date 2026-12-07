import { expect, fixture, html, oneEvent, waitUntil } from '@open-wc/testing';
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

describe('<mfp-stepper> narrow screens', () => {
    async function setup(width: number, orientation = 'horizontal') {
        const wrapper = await fixture<HTMLDivElement>(html`
            <div style="width: ${width}px">
                <mfp-stepper current="3" orientation=${orientation}>
                    <mfp-step label="Start"></mfp-step>
                    <mfp-step label="Personal"></mfp-step>
                    <mfp-step label="Address"></mfp-step>
                    <mfp-step label="Payment"></mfp-step>
                    <mfp-step label="Review"></mfp-step>
                    <mfp-step label="Done"></mfp-step>
                </mfp-stepper>
            </div>
        `);
        const stepper = wrapper.querySelector<MfpStepper>('mfp-stepper')!;
        await stepper.updateComplete;
        // Let the ResizeObserver deliver its first measurement.
        await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve)));
        await stepper.updateComplete;
        return { wrapper, stepper, steps: [...stepper.querySelectorAll<MfpStep>('mfp-step')] };
    }

    const caption = (stepper: MfpStepper) => stepper.shadowRoot!.querySelector('.caption');

    it('hides step labels and shows the current label as a caption when narrow', async () => {
        const { stepper, steps } = await setup(375);
        expect(steps.every((s) => s.hasAttribute('data-compact'))).to.equal(true);
        expect(caption(stepper)?.textContent?.trim()).to.equal('Payment');
        expect(caption(stepper)?.getAttribute('aria-hidden')).to.equal('true');
        // The hidden label is still in the step for screen readers.
        const label = steps[3]!.shadowRoot!.querySelector('.label')!;
        expect(label.textContent).to.include('Payment');
        expect(label.getBoundingClientRect().width).to.be.at.most(1);
    });

    it('shows full labels and no caption when there is room', async () => {
        const { stepper, steps } = await setup(800);
        expect(steps.some((s) => s.hasAttribute('data-compact'))).to.equal(false);
        expect(caption(stepper)).to.equal(null);
    });

    it('never goes compact in the vertical layout', async () => {
        const { stepper } = await setup(200, 'vertical');
        expect(caption(stepper)).to.equal(null);
    });

    // Lit warns "change-in-update" when an update sets state that schedules
    // another one; updateComplete resolves false in that case.
    it('finishes its first render without scheduling a second update', async () => {
        const wrapper = await fixture<HTMLDivElement>(html`<div style="width: 300px"></div>`);
        const stepper = document.createElement('mfp-stepper') as MfpStepper;
        for (const label of ['One', 'Two', 'Three', 'Four', 'Five']) {
            const step = document.createElement('mfp-step') as MfpStep;
            step.label = label;
            stepper.append(step);
        }
        wrapper.append(stepper);
        expect(await stepper.updateComplete).to.equal(true);
    });

    it('goes compact in the same update when switched to horizontal while narrow', async () => {
        const { stepper } = await setup(300, 'vertical');
        stepper.orientation = 'horizontal';
        expect(await stepper.updateComplete).to.equal(true);
        expect(caption(stepper)).to.not.equal(null);
    });

    it('switches modes when the stepper is resized', async () => {
        const { wrapper, stepper } = await setup(800);
        wrapper.style.width = '375px';
        await waitUntil(() => caption(stepper) !== null, 'caption should appear when narrowed');
        wrapper.style.width = '800px';
        await waitUntil(() => caption(stepper) === null, 'caption should go when widened');
    });

    it('no visible label text overlaps another at 375px', async () => {
        const { steps } = await setup(375);
        // Measure the text itself: labels overflow their step, so the step
        // and row boxes never overlap even when the words do.
        // Skip labels clipped to 1px for screen readers: a range's box ignores
        // the clip, so it would report text nobody can see.
        const boxes = steps
            .filter((s) => s.shadowRoot!.querySelector('.text')!.getBoundingClientRect().width > 1)
            .map((s) => {
                const range = document.createRange();
                range.selectNodeContents(s.shadowRoot!.querySelector('.label')!);
                return range.getBoundingClientRect();
            });
        for (let i = 1; i < boxes.length; i++) {
            expect(boxes[i]!.left, `label ${i + 1} overlaps label ${i}`).to.be.at.least(
                boxes[i - 1]!.right - 0.5,
            );
        }
    });
});

describe('<mfp-step> visuals', () => {
    it('shows only the pulse dot, not the number, on the current step', async () => {
        const el = await fixture<MfpStepper>(html`
            <mfp-stepper current="1">
                <mfp-step label="A"></mfp-step>
                <mfp-step label="B"></mfp-step>
            </mfp-stepper>
        `);
        const step = el.querySelectorAll<MfpStep>('mfp-step')[1]!;
        await step.updateComplete;
        const circle = step.shadowRoot!.querySelector('.circle')!;
        expect(circle.querySelector('.pulse')).to.exist;
        expect(circle.textContent?.trim()).to.equal('');
    });

    it('draws one focus ring on a clickable step, on the circle only', async () => {
        const el = await fixture<MfpStepper>(html`
            <mfp-stepper clickable>
                <mfp-step label="A"></mfp-step>
                <mfp-step label="B"></mfp-step>
            </mfp-stepper>
        `);
        const step = el.querySelector<MfpStep>('mfp-step')!;
        await step.updateComplete;
        await sendKeys({ press: 'Tab' });
        const row = step.shadowRoot!.querySelector<HTMLElement>('.row')!;
        expect(row.matches(':focus-visible'), 'row has keyboard focus').to.equal(true);
        expect(getComputedStyle(row).outlineStyle).to.equal('none');
        const circle = step.shadowRoot!.querySelector('.circle')!;
        expect(getComputedStyle(circle).outlineStyle).to.equal('solid');
    });
});

describe('<mfp-stepper> built-in strings', () => {
    const statusText = (step: MfpStep) =>
        step.shadowRoot!.querySelector('.visually-hidden')?.textContent ?? '';

    async function setup(attrs: { completed?: string; current?: string; error?: string } = {}) {
        const el = await fixture<MfpStepper>(html`
            <mfp-stepper
                current="1"
                completed-label=${attrs.completed ?? 'completed'}
                current-label=${attrs.current ?? 'in progress'}
                error-label=${attrs.error ?? 'error'}
            >
                <mfp-step label="A"></mfp-step>
                <mfp-step label="B"></mfp-step>
                <mfp-step label="C" error></mfp-step>
            </mfp-stepper>
        `);
        await el.updateComplete;
        const steps = [...el.querySelectorAll<MfpStep>('mfp-step')];
        await Promise.all(steps.map((s) => s.updateComplete));
        return { el, steps };
    }

    it('reads English status words by default', async () => {
        const el = await fixture<MfpStepper>(html`
            <mfp-stepper current="1">
                <mfp-step label="A"></mfp-step>
                <mfp-step label="B"></mfp-step>
            </mfp-stepper>
        `);
        await el.updateComplete;
        const steps = [...el.querySelectorAll<MfpStep>('mfp-step')];
        await Promise.all(steps.map((s) => s.updateComplete));
        expect(statusText(steps[0]!)).to.equal(', completed');
        expect(statusText(steps[1]!)).to.equal(', in progress');
    });

    it('reads status words from the stepper attributes', async () => {
        const { steps } = await setup({
            completed: 'terminé',
            current: 'en cours',
            error: 'erreur',
        });
        expect(statusText(steps[0]!)).to.equal(', terminé');
        expect(statusText(steps[1]!)).to.equal(', en cours');
        expect(statusText(steps[2]!)).to.equal(', erreur');
    });

    it('updates the steps when a status word changes after render', async () => {
        const { el, steps } = await setup();
        el.completedLabel = 'terminé';
        await el.updateComplete;
        await steps[0]!.updateComplete;
        expect(statusText(steps[0]!)).to.equal(', terminé');
    });
});
