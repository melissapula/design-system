import { expect, fixture, html } from '@open-wc/testing';
import './footer.js';
import type { MfpFooter } from './footer.js';

describe('<mfp-footer>', () => {
    it('renders slotted content inside a footer element', async () => {
        const el = await fixture<MfpFooter>(html`<mfp-footer>© 2026</mfp-footer>`);
        await el.updateComplete;
        const footerEl = el.shadowRoot?.querySelector('footer');
        expect(footerEl).to.exist;
        expect(el.textContent?.trim()).to.include('© 2026');
    });

    it('defaults to the "default" variant', async () => {
        const el = await fixture<MfpFooter>(html`<mfp-footer>x</mfp-footer>`);
        await el.updateComplete;
        expect(el.variant).to.equal('default');
        expect(el.getAttribute('variant')).to.equal('default');
    });

    it('reflects brand variant', async () => {
        const el = await fixture<MfpFooter>(html`<mfp-footer variant="brand">x</mfp-footer>`);
        await el.updateComplete;
        expect(el.getAttribute('variant')).to.equal('brand');
    });

    it('reflects dark variant', async () => {
        const el = await fixture<MfpFooter>(html`<mfp-footer variant="dark">x</mfp-footer>`);
        await el.updateComplete;
        expect(el.getAttribute('variant')).to.equal('dark');
    });
});

describe('<mfp-footer> accessibility', () => {
    for (const variant of ['default', 'brand', 'dark']) {
        it(`passes axe in the ${variant} variant`, async () => {
            const el = await fixture<MfpFooter>(html`
                <mfp-footer variant=${variant}><a href="/privacy">Privacy</a></mfp-footer>
            `);
            await expect(el).to.be.accessible();
        });
    }
});

describe('<mfp-footer> links', () => {
    it('gives a link nested in a wrapper the footer text color', async () => {
        const el = await fixture<MfpFooter>(html`
            <mfp-footer variant="dark" style="color: rgb(1, 2, 3)">
                <nav><a href="/privacy">Privacy</a></nav>
            </mfp-footer>
        `);
        const link = el.querySelector('a')!;
        expect(getComputedStyle(link).color).to.equal('rgb(1, 2, 3)');
    });

    it('lets a class on the link override the footer color', async () => {
        const style = document.createElement('style');
        style.textContent = '.custom-link { color: rgb(4, 5, 6); }';
        document.head.append(style);
        try {
            const el = await fixture<MfpFooter>(html`
                <mfp-footer
                    ><nav><a class="custom-link" href="/x">X</a></nav></mfp-footer
                >
            `);
            expect(getComputedStyle(el.querySelector('a')!).color).to.equal('rgb(4, 5, 6)');
        } finally {
            style.remove();
        }
    });

    it('adds the link rule once however many footers connect', async () => {
        await fixture(html`<div><mfp-footer>a</mfp-footer><mfp-footer>b</mfp-footer></div>`);
        const matches = document.adoptedStyleSheets.filter((sheet) =>
            [...sheet.cssRules].some((rule) => rule.cssText.includes('mfp-footer')),
        );
        expect(matches).to.have.length(1);
    });
});
