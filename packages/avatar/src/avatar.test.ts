import { expect, fixture, html, waitUntil } from '@open-wc/testing';
import './avatar.js';
import type { MfpAvatar } from './avatar.js';

describe('<mfp-avatar>', () => {
    it('renders initials from a two-word name', async () => {
        const el = await fixture<MfpAvatar>(html`<mfp-avatar name="Melissa Pula"></mfp-avatar>`);
        const text = el.shadowRoot?.textContent?.trim();
        expect(text).to.equal('MP');
    });

    it('renders initials from a single-word name', async () => {
        const el = await fixture<MfpAvatar>(html`<mfp-avatar name="Melissa"></mfp-avatar>`);
        const text = el.shadowRoot?.textContent?.trim();
        expect(text).to.equal('ME');
    });

    it('renders an <img> when src is given', async () => {
        const el = await fixture<MfpAvatar>(html`<mfp-avatar src="/x.png" name="A"></mfp-avatar>`);
        expect(el.shadowRoot?.querySelector('img')).to.exist;
    });

    it('renders status dot when status is set', async () => {
        const el = await fixture<MfpAvatar>(
            html`<mfp-avatar name="A" status="online"></mfp-avatar>`,
        );
        const dot = el.shadowRoot?.querySelector('.status');
        expect(dot?.getAttribute('data-status')).to.equal('online');
    });

    // WCAG 1.4.1: status can't rely on color alone, and forced-colors mode
    // paints every dot the same color, so each status needs its own shape.
    it('gives each status a distinct shape, not only a distinct color', async () => {
        const statuses = ['online', 'busy', 'away', 'offline'] as const;
        const shapes = await Promise.all(
            statuses.map(async (status) => {
                const el = await fixture<MfpAvatar>(
                    html`<mfp-avatar name="A" size="xl" status=${status}></mfp-avatar>`,
                );
                const dot = el.shadowRoot!.querySelector('.status')!;
                const after = getComputedStyle(dot, '::after');
                return [
                    getComputedStyle(dot).boxShadow === 'none' ? 'no-ring' : 'ring',
                    getComputedStyle(dot).backgroundImage === 'none' ? 'flat' : 'split',
                    after.display,
                    after.display === 'none' ? '' : `${after.width}x${after.height}`,
                ].join('|');
            }),
        );
        expect(new Set(shapes).size, shapes.join(' / ')).to.equal(statuses.length);
    });
});

describe('<mfp-avatar> image fallback', () => {
    const BROKEN = '/__missing-avatar__.png';
    const GOOD = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';

    it('falls back to initials when the image fails, and shows a new src', async () => {
        const originalWarn = console.warn;
        const warnings: string[] = [];
        console.warn = (...args: unknown[]) => warnings.push(String(args[0]));
        try {
            const el = await fixture<MfpAvatar>(
                html`<mfp-avatar src=${BROKEN} name="Ada Lovelace"></mfp-avatar>`,
            );
            await waitUntil(
                () => !el.shadowRoot!.querySelector('img'),
                'the broken image is replaced',
            );
            expect(el.shadowRoot!.textContent!.trim()).to.equal('AL');

            el.src = GOOD;
            await el.updateComplete;
            expect(el.shadowRoot!.querySelector('img')).to.exist;
            const extraUpdates = warnings.filter((w) => w.includes('scheduled an update'));
            expect(extraUpdates).to.deep.equal([]);
        } finally {
            console.warn = originalWarn;
        }
    });
});

describe('<mfp-avatar> roles', () => {
    it('exposes initials as an image named by the name', async () => {
        const el = await fixture<MfpAvatar>(html`<mfp-avatar name="Ada Lovelace"></mfp-avatar>`);
        const span = el.shadowRoot!.querySelector('[aria-label]')!;
        expect(span.getAttribute('role')).to.equal('img');
        expect(span.getAttribute('aria-label')).to.equal('Ada Lovelace');
    });

    it('exposes the placeholder icon as an image', async () => {
        const el = await fixture<MfpAvatar>(html`<mfp-avatar></mfp-avatar>`);
        const icon = el.shadowRoot!.querySelector('svg')!;
        expect(icon.getAttribute('role')).to.equal('img');
        expect(icon.getAttribute('aria-label')).to.equal('User avatar');
    });
});

describe('<mfp-avatar> accessibility', () => {
    it('passes axe with initials and a status', async () => {
        const el = await fixture<MfpAvatar>(
            html`<mfp-avatar name="Ada Lovelace" status="online"></mfp-avatar>`,
        );
        await expect(el).to.be.accessible();
    });

    it('passes axe with an image', async () => {
        const el = await fixture<MfpAvatar>(html`
            <mfp-avatar
                src="data:image/gif;base64,R0lGODlhAQABAAAAACw="
                alt="Ada Lovelace"
                shape="square"
            ></mfp-avatar>
        `);
        await expect(el).to.be.accessible();
    });
});
