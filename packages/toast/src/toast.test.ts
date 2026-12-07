import { expect, fixture, html } from '@open-wc/testing';
import { resetMouse, sendKeys, sendMouse } from '@web/test-runner-commands';
import { showToast } from './toast.js';
import type { MfpToast } from './toast.js';

/** Let entrance animations and transitions finish so axe measures final colors. */
async function settled(el: Element): Promise<void> {
    const animations = [...document.getAnimations(), ...(el.shadowRoot?.getAnimations() ?? [])];
    await Promise.all(animations.map((a) => a.finished.catch(() => undefined)));
}

const CONTAINER_ID = 'mfp-toast-container';
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function centerOf(node: Element): [number, number] {
    const r = node.getBoundingClientRect();
    return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)];
}

// Runs first, before any test removes the container.
describe('showToast() container on load', () => {
    it('exists with its live regions before the first toast', () => {
        // Booleans only: chai can stall formatting an element in a failure.
        const container = document.getElementById(CONTAINER_ID);
        expect(container !== null, 'container exists').to.equal(true);
        expect(!!container?.querySelector('[aria-live="polite"]'), 'polite region').to.equal(true);
        expect(!!container?.querySelector('[aria-live="assertive"]'), 'assertive region').to.equal(
            true,
        );
        expect(!!container?.querySelector('mfp-toast'), 'no toast yet').to.equal(false);
    });
});

describe('showToast() over a modal dialog', () => {
    let dialog: HTMLDialogElement;

    beforeEach(async () => {
        dialog = await fixture<HTMLDialogElement>(html` <dialog><button>Inside</button></dialog> `);
        dialog.showModal();
        dialog.querySelector('button')!.focus();
    });

    afterEach(async () => {
        if (dialog.open) dialog.close();
        await resetMouse();
        document.getElementById(CONTAINER_ID)?.remove();
    });

    it('can be dismissed with the mouse while the modal is open', async () => {
        const toast = showToast({ message: 'Saved', duration: 0 });
        await toast.updateComplete;
        await settled(toast);
        const close = toast.shadowRoot!.querySelector<HTMLButtonElement>('.close')!;
        let dismissed = false;
        toast.addEventListener('dismiss', () => (dismissed = true));
        await sendMouse({ type: 'click', position: centerOf(close) });
        expect(dismissed, 'dismiss fired').to.equal(true);
        expect(toast.isConnected).to.equal(false);
    });

    it('can be dismissed from the keyboard while the modal is open', async () => {
        const toast = showToast({ message: 'Saved', duration: 0 });
        await toast.updateComplete;
        const close = toast.shadowRoot!.querySelector<HTMLButtonElement>('.close')!;
        close.focus();
        expect(toast.shadowRoot!.activeElement === close, 'close button focused').to.equal(true);
        await sendKeys({ press: 'Enter' });
        expect(toast.isConnected).to.equal(false);
    });

    it('moves back to the page when the modal closes', async () => {
        showToast({ message: 'Saved', duration: 0 });
        dialog.close();
        await new Promise((resolve) => dialog.addEventListener('close', resolve, { once: true }));
        const container = document.getElementById(CONTAINER_ID)!;
        expect(container.parentElement === document.body, 'container in body').to.equal(true);
        expect(container.matches(':popover-open'), 'popover open').to.equal(true);
    });
});

describe('<mfp-toast> announcements', () => {
    afterEach(() => {
        document.getElementById(CONTAINER_ID)?.remove();
    });

    it('puts error toasts in the assertive region and the rest in the polite one', () => {
        const error = showToast({ message: 'Failed', variant: 'error', duration: 0 });
        const info = showToast({ message: 'Saved', duration: 0 });
        expect(error.parentElement!.getAttribute('aria-live')).to.equal('assertive');
        expect(info.parentElement!.getAttribute('aria-live')).to.equal('polite');
    });

    it('does not nest a role inside the live region', async () => {
        const toast = showToast({ message: 'Saved', duration: 0 });
        await toast.updateComplete;
        const roles = [...toast.shadowRoot!.querySelectorAll('[role]')].map((n) =>
            n.getAttribute('role'),
        );
        expect(roles).to.deep.equal([]);
    });

    it('is its own live region when used on its own: alert for errors, status otherwise', async () => {
        const error = await fixture<MfpToast>(
            html`<mfp-toast variant="error" message="Failed" duration="0"></mfp-toast>`,
        );
        const info = await fixture<MfpToast>(
            html`<mfp-toast message="Saved" duration="0"></mfp-toast>`,
        );
        expect(error.shadowRoot!.querySelector('.message')!.getAttribute('role')).to.equal('alert');
        expect(info.shadowRoot!.querySelector('.message')!.getAttribute('role')).to.equal('status');
    });
});

describe('<mfp-toast> timer', () => {
    afterEach(() => {
        document.getElementById(CONTAINER_ID)?.remove();
    });

    it('pauses while hovered and resumes after the pointer leaves', async () => {
        const toast = showToast({ message: 'Saved', duration: 100 });
        toast.dispatchEvent(new Event('mouseenter'));
        await wait(200);
        expect(toast.isConnected, 'while hovered').to.equal(true);
        toast.dispatchEvent(new Event('mouseleave'));
        await wait(200);
        expect(toast.isConnected, 'after leaving').to.equal(false);
    });

    it('pauses while focus is inside and resumes when focus leaves', async () => {
        const toast = showToast({ message: 'Saved', duration: 100 });
        await toast.updateComplete;
        toast.shadowRoot!.querySelector<HTMLButtonElement>('.close')!.focus();
        await wait(200);
        expect(toast.isConnected, 'while focused').to.equal(true);
        toast.shadowRoot!.querySelector<HTMLButtonElement>('.close')!.blur();
        await wait(200);
        expect(toast.isConnected, 'after blur').to.equal(false);
    });

    it('restarts with a duration set after it is shown', async () => {
        const toast = showToast({ message: 'Saved', duration: 0 });
        await toast.updateComplete;
        toast.duration = 50;
        await wait(150);
        expect(toast.isConnected).to.equal(false);
    });
});

describe('<mfp-toast>', () => {
    afterEach(() => {
        // Clean up the global container between tests
        document.getElementById('mfp-toast-container')?.remove();
    });

    it('renders a message inline', async () => {
        const el = await fixture<MfpToast>(html`<mfp-toast message="Hello"></mfp-toast>`);
        expect(el.shadowRoot?.querySelector('.message')?.textContent?.trim()).to.equal('Hello');
    });

    it('showToast() appends to a singleton container', () => {
        const toast = showToast({ message: 'A' });
        const container = document.getElementById('mfp-toast-container');
        expect(container).to.exist;
        expect(container?.contains(toast)).to.equal(true);

        const toast2 = showToast({ message: 'B' });
        // Same container, two toasts
        expect(container?.querySelectorAll('mfp-toast').length).to.equal(2);
        toast.remove();
        toast2.remove();
    });

    it('auto-dismisses after duration', async () => {
        const toast = showToast({ message: 'temp', duration: 50 });
        await new Promise((r) => setTimeout(r, 80));
        expect(toast.isConnected).to.equal(false);
    });

    it('does not auto-dismiss when duration is 0', async () => {
        const toast = showToast({ message: 'sticky', duration: 0 });
        await new Promise((r) => setTimeout(r, 50));
        expect(toast.isConnected).to.equal(true);
        toast.remove();
    });
});

describe('<mfp-toast> accessibility', () => {
    for (const variant of ['info', 'success', 'warning', 'error']) {
        it(`passes axe as a ${variant} toast`, async () => {
            const el = await fixture<MfpToast>(
                html`<mfp-toast variant=${variant} message="Saved" duration="0"></mfp-toast>`,
            );
            await settled(el);
            await expect(el).to.be.accessible();
        });
    }
});

describe('<mfp-toast> colors', () => {
    for (const variant of ['success', 'warning', 'error', 'info']) {
        it(`uses the ${variant} solid-fg token for text`, async () => {
            const el = await fixture<MfpToast>(html`
                <mfp-toast
                    variant=${variant}
                    message="x"
                    duration="0"
                    style="--color-status-${variant}-solid-fg: rgb(1, 2, 3)"
                ></mfp-toast>
            `);
            expect(getComputedStyle(el).color).to.equal('rgb(1, 2, 3)');
        });
    }
});

describe('<mfp-toast> built-in strings', () => {
    afterEach(() => {
        document.getElementById(CONTAINER_ID)?.remove();
    });

    const closeLabel = (el: MfpToast) =>
        el.shadowRoot!.querySelector('.close')!.getAttribute('aria-label');

    it('names the dismiss button "Dismiss" by default', async () => {
        const el = await fixture<MfpToast>(html`<mfp-toast message="Saved"></mfp-toast>`);
        expect(closeLabel(el)).to.equal('Dismiss');
    });

    it('names the dismiss button from dismiss-label', async () => {
        const el = await fixture<MfpToast>(
            html`<mfp-toast message="Enregistré" dismiss-label="Fermer"></mfp-toast>`,
        );
        expect(closeLabel(el)).to.equal('Fermer');
    });

    it('passes dismissLabel through showToast()', async () => {
        const toast = showToast({ message: 'Enregistré', dismissLabel: 'Fermer' });
        await toast.updateComplete;
        expect(closeLabel(toast)).to.equal('Fermer');
        toast.remove();
    });
});
