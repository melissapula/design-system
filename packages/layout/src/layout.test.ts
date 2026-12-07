import { expect, fixture, html } from '@open-wc/testing';
import './index.js';
import type { MfpCol, MfpContainer, MfpRow } from './index.js';

describe('<mfp-col>', () => {
    it('takes span as a number property and lays out from it', async () => {
        const row = await fixture<MfpRow>(html`
            <mfp-row gap="none" style="width: 1200px">
                <mfp-col></mfp-col>
                <mfp-col></mfp-col>
            </mfp-row>
        `);
        const [first, second] = [...row.querySelectorAll<MfpCol>('mfp-col')];
        first!.span = 3;
        second!.span = 9;
        await Promise.all([first!.updateComplete, second!.updateComplete]);
        expect(first!.getAttribute('span')).to.equal('3');
        expect(first!.getBoundingClientRect().width).to.be.closeTo(300, 1);
        expect(second!.getBoundingClientRect().width).to.be.closeTo(900, 1);
    });

    it('reads span from the attribute as a number', async () => {
        const col = await fixture<MfpCol>(html`<mfp-col span="6"></mfp-col>`);
        expect(col.span).to.equal(6);
    });

    it('removes the attribute when span is cleared, going back to an equal share', async () => {
        const row = await fixture<MfpRow>(html`
            <mfp-row gap="none" style="width: 1200px">
                <mfp-col span="3"></mfp-col>
                <mfp-col></mfp-col>
            </mfp-row>
        `);
        const first = row.querySelector<MfpCol>('mfp-col')!;
        first.span = undefined;
        await first.updateComplete;
        expect(first.hasAttribute('span')).to.equal(false);
        expect(first.getBoundingClientRect().width).to.be.closeTo(600, 1);
    });

    it('reflects align', async () => {
        const col = await fixture<MfpCol>(html`<mfp-col></mfp-col>`);
        col.align = 'center';
        await col.updateComplete;
        expect(col.getAttribute('align')).to.equal('center');
        expect(getComputedStyle(col).alignSelf).to.equal('center');
    });
});

describe('<mfp-row>', () => {
    it('reflects gap, wrap, align and justify set as properties', async () => {
        const row = await fixture<MfpRow>(html`<mfp-row></mfp-row>`);
        row.gap = 'none';
        row.wrap = true;
        row.align = 'center';
        row.justify = 'between';
        await row.updateComplete;
        expect(row.getAttribute('gap')).to.equal('none');
        expect(row.hasAttribute('wrap')).to.equal(true);
        expect(row.getAttribute('align')).to.equal('center');
        expect(row.getAttribute('justify')).to.equal('between');
        const style = getComputedStyle(row);
        expect(style.flexWrap).to.equal('wrap');
        expect(style.justifyContent).to.equal('space-between');
        expect(style.alignItems).to.equal('center');
        expect(style.columnGap).to.equal('0px');
    });

    it('leaves gap, align and justify attributes off by default', async () => {
        const row = await fixture<MfpRow>(html`<mfp-row></mfp-row>`);
        expect(row.hasAttribute('gap')).to.equal(false);
        expect(row.hasAttribute('align')).to.equal(false);
        expect(row.hasAttribute('justify')).to.equal(false);
        expect(row.hasAttribute('wrap')).to.equal(false);
    });
});

describe('<mfp-container>', () => {
    it('reflects size set as a property', async () => {
        const container = await fixture<MfpContainer>(html`<mfp-container></mfp-container>`);
        container.size = 'full';
        await container.updateComplete;
        expect(container.getAttribute('size')).to.equal('full');
        expect(getComputedStyle(container).maxWidth).to.equal('none');
    });
});
