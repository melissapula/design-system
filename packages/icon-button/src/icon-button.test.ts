import { expect, fixture, html } from '@open-wc/testing';
import './icon-button.js';
import type { MfpIconButton } from './icon-button.js';

const ICON = html`<svg viewBox="0 0 16 16" aria-hidden="true">
    <path d="M2 2h12v12H2z"></path>
</svg>`;

describe('<mfp-icon-button>', () => {
    it('uses its label as the inner button accessible name', async () => {
        const el = await fixture<MfpIconButton>(
            html`<mfp-icon-button label="Close">${ICON}</mfp-icon-button>`,
        );
        const button = el.shadowRoot!.querySelector('button')!;
        expect(button.getAttribute('aria-label')).to.equal('Close');
        expect(button.type).to.equal('button');
    });

    it('reflects variant, size and disabled', async () => {
        const el = await fixture<MfpIconButton>(
            html`<mfp-icon-button label="Close">${ICON}</mfp-icon-button>`,
        );
        el.variant = 'danger';
        el.size = 'lg';
        el.disabled = true;
        await el.updateComplete;
        expect(el.getAttribute('variant')).to.equal('danger');
        expect(el.getAttribute('size')).to.equal('lg');
        expect(el.shadowRoot!.querySelector('button')!.disabled).to.equal(true);
    });

    it('submits its form when type="submit" is clicked', async () => {
        const form = await fixture<HTMLFormElement>(html`
            <form>
                <mfp-icon-button type="submit" label="Send">${ICON}</mfp-icon-button>
            </form>
        `);
        let submits = 0;
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            submits++;
        });
        const el = form.querySelector<MfpIconButton>('mfp-icon-button')!;
        // Compared by identity: chai stalls formatting Lit elements in a failed equal.
        expect(el.form === form, 'el.form is the enclosing form').to.equal(true);
        el.shadowRoot!.querySelector('button')!.click();
        await new Promise((r) => setTimeout(r, 0));
        expect(submits).to.equal(1);
    });

    it('does not submit when disabled', async () => {
        const form = await fixture<HTMLFormElement>(html`
            <form>
                <mfp-icon-button type="submit" label="Send" disabled>${ICON}</mfp-icon-button>
            </form>
        `);
        let submits = 0;
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            submits++;
        });
        const el = form.querySelector<MfpIconButton>('mfp-icon-button')!;
        el.shadowRoot!.querySelector('button')!.click();
        await new Promise((r) => setTimeout(r, 0));
        expect(submits).to.equal(0);
    });

    it('resets its form when type="reset" is clicked', async () => {
        const form = await fixture<HTMLFormElement>(html`
            <form>
                <input name="q" value="start" />
                <mfp-icon-button type="reset" label="Clear">${ICON}</mfp-icon-button>
            </form>
        `);
        const input = form.querySelector('input')!;
        input.value = 'changed';
        const el = form.querySelector<MfpIconButton>('mfp-icon-button')!;
        el.shadowRoot!.querySelector('button')!.click();
        expect(input.value).to.equal('start');
    });

    it('renders no empty aria-label when label is missing', async () => {
        const originalWarn = console.warn;
        console.warn = () => {};
        try {
            const el = await fixture<MfpIconButton>(
                html`<mfp-icon-button>${ICON}</mfp-icon-button>`,
            );
            const button = el.shadowRoot!.querySelector('button')!;
            expect(button.hasAttribute('aria-label')).to.equal(false);
        } finally {
            console.warn = originalWarn;
        }
    });

    it('warns once, not on every update, when label is missing', async () => {
        const originalWarn = console.warn;
        const warnings: unknown[][] = [];
        console.warn = (...args: unknown[]) => warnings.push(args);
        try {
            const el = await fixture<MfpIconButton>(
                html`<mfp-icon-button>${ICON}</mfp-icon-button>`,
            );
            el.size = 'lg';
            await el.updateComplete;
            el.variant = 'primary';
            await el.updateComplete;
            const labelWarnings = warnings.filter((args) =>
                String(args[0]).includes('<mfp-icon-button>'),
            );
            expect(labelWarnings.length).to.equal(1);
        } finally {
            console.warn = originalWarn;
        }
    });

    it('passes axe in each variant', async () => {
        const el = await fixture<HTMLDivElement>(html`
            <div>
                <mfp-icon-button label="Edit" variant="primary">${ICON}</mfp-icon-button>
                <mfp-icon-button label="Copy" variant="secondary">${ICON}</mfp-icon-button>
                <mfp-icon-button label="Delete" variant="danger">${ICON}</mfp-icon-button>
                <mfp-icon-button label="Close" disabled>${ICON}</mfp-icon-button>
            </div>
        `);
        await expect(el).to.be.accessible();
    });
});

describe('<mfp-icon-button> colors', () => {
    it('uses the error solid-fg token for danger text', async () => {
        const el = await fixture<MfpIconButton>(html`
            <mfp-icon-button
                variant="danger"
                label="Delete"
                style="--color-status-error-solid-fg: rgb(1, 2, 3)"
                >x</mfp-icon-button
            >
        `);
        await el.updateComplete;
        const button = el.shadowRoot!.querySelector('button')!;
        expect(getComputedStyle(button).color).to.equal('rgb(1, 2, 3)');
    });
});

describe('<mfp-icon-button> focus', () => {
    it('focus() moves focus to the inner <button>', async () => {
        const el = await fixture<MfpIconButton>(
            html`<mfp-icon-button label="Close"></mfp-icon-button>`,
        );
        const inner = el.shadowRoot!.querySelector('button');
        el.focus();
        // Compare by identity: chai stalls formatting elements in a failed equal.
        expect(el.shadowRoot!.activeElement === inner, 'inner control has focus').to.equal(true);
    });
});
