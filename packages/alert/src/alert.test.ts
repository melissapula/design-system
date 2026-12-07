import { expect, fixture, html } from '@open-wc/testing';
import './alert.js';
import type { MfpAlert } from './alert.js';

describe('<mfp-alert>', () => {
    it('renders slotted message', async () => {
        const el = await fixture<MfpAlert>(html`<mfp-alert>Hello there</mfp-alert>`);
        expect(el.textContent?.trim()).to.include('Hello there');
    });

    it('shows the dismiss button only when dismissible', async () => {
        const el = await fixture<MfpAlert>(html`<mfp-alert>x</mfp-alert>`);
        expect(el.shadowRoot?.querySelector('.close')).to.equal(null);
        const el2 = await fixture<MfpAlert>(html`<mfp-alert dismissible>x</mfp-alert>`);
        expect(el2.shadowRoot?.querySelector('.close')).to.exist;
    });

    it('dismissing fires close and hides the alert without removing it', async () => {
        const container = await fixture<HTMLDivElement>(html`
            <div>
                <mfp-alert dismissible>dismiss me</mfp-alert>
            </div>
        `);
        const alert = container.querySelector<MfpAlert>('mfp-alert')!;
        let closed = false;
        alert.addEventListener('close', () => (closed = true));
        alert.shadowRoot!.querySelector<HTMLButtonElement>('.close')!.click();
        expect(closed).to.equal(true);
        expect(container.querySelector('mfp-alert') === alert, 'alert stays in the DOM').to.equal(
            true,
        );
        expect(alert.hidden).to.equal(true);
        expect(getComputedStyle(alert).display).to.equal('none');
    });

    it('stays visible when close is canceled', async () => {
        const alert = await fixture<MfpAlert>(html`<mfp-alert dismissible>keep me</mfp-alert>`);
        alert.addEventListener('close', (e) => e.preventDefault());
        alert.shadowRoot!.querySelector<HTMLButtonElement>('.close')!.click();
        expect(alert.isConnected).to.equal(true);
        expect(alert.hidden).to.equal(false);
        expect(getComputedStyle(alert).display).to.equal('flex');
    });

    it('can be shown again by clearing hidden', async () => {
        const alert = await fixture<MfpAlert>(html`<mfp-alert dismissible>again</mfp-alert>`);
        alert.shadowRoot!.querySelector<HTMLButtonElement>('.close')!.click();
        alert.hidden = false;
        expect(getComputedStyle(alert).display).to.equal('flex');
    });
});

describe('<mfp-alert> live region role', () => {
    const expected: Record<string, string> = {
        info: 'status',
        success: 'status',
        warning: 'alert',
        error: 'alert',
    };
    for (const [variant, role] of Object.entries(expected)) {
        it(`uses role="${role}" for ${variant}`, async () => {
            const el = await fixture<MfpAlert>(
                html`<mfp-alert variant=${variant}>Message</mfp-alert>`,
            );
            expect(el.shadowRoot!.querySelector('.body')!.getAttribute('role')).to.equal(role);
        });
    }
});

describe('<mfp-alert> accessibility', () => {
    for (const variant of ['info', 'success', 'warning', 'error']) {
        it(`passes axe as a dismissible ${variant} alert with a heading`, async () => {
            const el = await fixture<MfpAlert>(html`
                <mfp-alert variant=${variant} heading="Heads up" dismissible
                    >Something happened.</mfp-alert
                >
            `);
            await expect(el).to.be.accessible();
        });
    }
});

describe('<mfp-alert> built-in strings', () => {
    const closeLabel = (el: MfpAlert) =>
        el.shadowRoot!.querySelector('.close')!.getAttribute('aria-label');

    it('names the dismiss button "Dismiss" by default', async () => {
        const el = await fixture<MfpAlert>(html`<mfp-alert dismissible>Saved</mfp-alert>`);
        expect(closeLabel(el)).to.equal('Dismiss');
    });

    it('names the dismiss button from dismiss-label', async () => {
        const el = await fixture<MfpAlert>(
            html`<mfp-alert dismissible dismiss-label="Fermer">Enregistré</mfp-alert>`,
        );
        expect(closeLabel(el)).to.equal('Fermer');
    });
});
