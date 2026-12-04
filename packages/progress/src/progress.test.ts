import { expect, fixture, html, nextFrame } from '@open-wc/testing';
import './progress.js';
import type { MfpProgress } from './progress.js';

/** The native <progress> the single bar renders in its shadow root. */
function nativeProgress(el: MfpProgress): HTMLProgressElement | null {
    return el.shadowRoot?.querySelector('progress') ?? null;
}

/** Shadow text with runs of whitespace collapsed, so "300 / 1000" matches however it is split. */
function shadowText(el: MfpProgress): string {
    return (el.shadowRoot?.textContent ?? '').replace(/\s+/g, ' ').trim();
}

/** The labelled group that wraps a stacked bar (in the shadow root, or the host itself). */
function stackedGroup(el: MfpProgress): Element | null {
    const inShadow = el.shadowRoot?.querySelector('[role="group"]') ?? null;
    if (inShadow) return inShadow;
    return el.getAttribute('role') === 'group' ? el : null;
}

/** Rendered widths, in px, of each <mfp-progress-segment> child. */
function segmentWidths(el: MfpProgress): number[] {
    return Array.from(el.querySelectorAll('mfp-progress-segment')).map(
        (s) => s.getBoundingClientRect().width,
    );
}

// The stacked fixtures fix the host at 400px, and the track is assumed to span the
// host's full width, so a segment worth 30% of max should draw 120px wide.
const TRACK_PX = 400;
const PX_TOLERANCE = 1;

describe('<mfp-progress>', () => {
    describe('single bar', () => {
        it('renders a native <progress> with the given value and max', async () => {
            const el = await fixture<MfpProgress>(
                html`<mfp-progress label="Required chores" value="3" max="5"></mfp-progress>`,
            );
            const progress = nativeProgress(el);
            expect(progress).to.exist;
            expect(progress!.value).to.equal(3);
            expect(progress!.max).to.equal(5);
        });

        it('defaults max to 100', async () => {
            const el = await fixture<MfpProgress>(
                html`<mfp-progress label="Loading" value="40"></mfp-progress>`,
            );
            expect(nativeProgress(el)!.max).to.equal(100);
        });

        it('names the native <progress> with label via aria-label', async () => {
            const el = await fixture<MfpProgress>(
                html`<mfp-progress label="Required chores" value="3" max="5"></mfp-progress>`,
            );
            expect(nativeProgress(el)!.getAttribute('aria-label')).to.equal('Required chores');
        });

        it('updates the native <progress> when value changes', async () => {
            const el = await fixture<MfpProgress>(
                html`<mfp-progress label="Quest" value="10" max="100"></mfp-progress>`,
            );
            el.value = 70;
            await el.updateComplete;
            expect(nativeProgress(el)!.value).to.equal(70);
        });

        it('shows "value / max" text when show-value is set', async () => {
            const el = await fixture<MfpProgress>(
                html`<mfp-progress label="Quest" value="300" max="1000" show-value></mfp-progress>`,
            );
            expect(shadowText(el)).to.include('300 / 1000');
        });

        it('shows no "value / max" text without show-value', async () => {
            const el = await fixture<MfpProgress>(
                html`<mfp-progress label="Quest" value="300" max="1000"></mfp-progress>`,
            );
            expect(shadowText(el)).not.to.include('300 / 1000');
        });

        it('clamps a value above max to max in the shown text', async () => {
            const el = await fixture<MfpProgress>(
                html`<mfp-progress
                    label="Quest"
                    value="1200"
                    max="1000"
                    show-value
                ></mfp-progress>`,
            );
            expect(shadowText(el)).to.include('1000 / 1000');
        });

        it('clamps a negative value to 0 in the shown text', async () => {
            const el = await fixture<MfpProgress>(
                html`<mfp-progress label="Quest" value="-50" max="1000" show-value></mfp-progress>`,
            );
            expect(shadowText(el)).to.include('0 / 1000');
            expect(shadowText(el)).not.to.include('-50');
        });

        it('passes the axe accessibility check', async () => {
            const el = await fixture<MfpProgress>(
                html`<mfp-progress label="Required chores" value="3" max="5"></mfp-progress>`,
            );
            await expect(el).to.be.accessible();
        });
    });

    describe('stacked bar', () => {
        it('renders no native <progress> when it has segments', async () => {
            const el = await fixture<MfpProgress>(html`
                <mfp-progress label="Guild quest" max="1000">
                    <mfp-progress-segment
                        label="Ana"
                        value="300"
                        color="red"
                    ></mfp-progress-segment>
                    <mfp-progress-segment
                        label="Ben"
                        value="150"
                        color="blue"
                    ></mfp-progress-segment>
                </mfp-progress>
            `);
            expect(nativeProgress(el)).to.equal(null);
        });

        it('draws each segment at its share of max', async () => {
            const el = await fixture<MfpProgress>(html`
                <mfp-progress label="Guild quest" max="1000" style="width: ${TRACK_PX}px">
                    <mfp-progress-segment
                        label="Ana"
                        value="300"
                        color="red"
                    ></mfp-progress-segment>
                    <mfp-progress-segment
                        label="Ben"
                        value="150"
                        color="blue"
                    ></mfp-progress-segment>
                </mfp-progress>
            `);
            await nextFrame();
            const [ana, ben] = segmentWidths(el);
            expect(ana).to.be.closeTo(120, PX_TOLERANCE);
            expect(ben).to.be.closeTo(60, PX_TOLERANCE);
        });

        it('scales segments to fill the track when their sum is over max', async () => {
            const el = await fixture<MfpProgress>(html`
                <mfp-progress label="Guild quest" max="1000" style="width: ${TRACK_PX}px">
                    <mfp-progress-segment
                        label="Ana"
                        value="600"
                        color="red"
                    ></mfp-progress-segment>
                    <mfp-progress-segment
                        label="Ben"
                        value="900"
                        color="blue"
                    ></mfp-progress-segment>
                </mfp-progress>
            `);
            await nextFrame();
            const [ana, ben] = segmentWidths(el);
            // 600 : 900 of a 1500 total, scaled into 400px → 160px and 240px.
            expect(ana).to.be.closeTo(160, PX_TOLERANCE);
            expect(ben).to.be.closeTo(240, PX_TOLERANCE);
        });

        it('draws a negative segment at zero width without shrinking the others', async () => {
            const el = await fixture<MfpProgress>(html`
                <mfp-progress label="Guild quest" max="1000" style="width: ${TRACK_PX}px">
                    <mfp-progress-segment
                        label="Ana"
                        value="-50"
                        color="red"
                    ></mfp-progress-segment>
                    <mfp-progress-segment
                        label="Ben"
                        value="500"
                        color="blue"
                    ></mfp-progress-segment>
                </mfp-progress>
            `);
            await nextFrame();
            const [ana, ben] = segmentWidths(el);
            expect(ana).to.be.closeTo(0, PX_TOLERANCE);
            expect(ben).to.be.closeTo(200, PX_TOLERANCE);
        });

        it('shows the segment total, clamped to max, when show-value is set', async () => {
            const el = await fixture<MfpProgress>(html`
                <mfp-progress label="Guild quest" max="1000" show-value>
                    <mfp-progress-segment
                        label="Ana"
                        value="600"
                        color="red"
                    ></mfp-progress-segment>
                    <mfp-progress-segment
                        label="Ben"
                        value="900"
                        color="blue"
                    ></mfp-progress-segment>
                </mfp-progress>
            `);
            expect(shadowText(el)).to.include('1000 / 1000');
            expect(shadowText(el)).not.to.include('1500');
        });

        it('exposes a labelled group that lists each segment and the max', async () => {
            const el = await fixture<MfpProgress>(html`
                <mfp-progress label="Guild quest" max="1000">
                    <mfp-progress-segment
                        label="Ana"
                        value="300"
                        color="red"
                    ></mfp-progress-segment>
                    <mfp-progress-segment
                        label="Ben"
                        value="150"
                        color="blue"
                    ></mfp-progress-segment>
                </mfp-progress>
            `);
            const group = stackedGroup(el);
            expect(group, 'an element with role="group"').to.exist;
            const name = group!.getAttribute('aria-label') ?? '';
            expect(name).to.include('Ana 300');
            expect(name).to.include('Ben 150');
            expect(name).to.include('1000');
        });

        it('offers a legend slot for per-segment values', async () => {
            const el = await fixture<MfpProgress>(html`
                <mfp-progress label="Guild quest" max="1000">
                    <mfp-progress-segment
                        label="Ana"
                        value="300"
                        color="red"
                    ></mfp-progress-segment>
                    <div slot="legend">Ana 300, Ben 150</div>
                </mfp-progress>
            `);
            const legend = el.querySelector('[slot="legend"]')!;
            expect(legend.assignedSlot, 'legend content is slotted').to.exist;
            expect(legend.assignedSlot!.name).to.equal('legend');
        });

        it('passes the axe accessibility check', async () => {
            const el = await fixture<MfpProgress>(html`
                <mfp-progress label="Guild quest" max="1000">
                    <mfp-progress-segment
                        label="Ana"
                        value="300"
                        color="red"
                    ></mfp-progress-segment>
                    <mfp-progress-segment
                        label="Ben"
                        value="150"
                        color="blue"
                    ></mfp-progress-segment>
                    <div slot="legend">Ana 300, Ben 150</div>
                </mfp-progress>
            `);
            await expect(el).to.be.accessible();
        });
    });
});
