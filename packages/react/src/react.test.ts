import { expect } from '@open-wc/testing';
import React from 'react';
import ReactDOM from 'react-dom';
import ReactDOMClient, { type Root } from 'react-dom/client';
import type { MfpAccordionItem as MfpAccordionItemElement } from '@mfp-design-system/accordion';
import type { MfpSwitch as MfpSwitchElement } from '@mfp-design-system/switch';
import { MfpAccordionItem, MfpBadge, MfpStepper, MfpSwitch } from './index.js';

describe('@mfp-design-system/react', () => {
    let container: HTMLDivElement;
    let root: Root;

    /** Renders synchronously, so effects (where props become properties) have run on return. */
    function render(element: React.ReactElement): void {
        ReactDOM.flushSync(() => root.render(element));
    }

    beforeEach(() => {
        container = document.createElement('div');
        document.body.append(container);
        root = ReactDOMClient.createRoot(container);
    });

    afterEach(() => {
        ReactDOM.flushSync(() => root.unmount());
        container.remove();
    });

    it('renders the custom element for the wrapper', () => {
        render(React.createElement(MfpBadge, null, 'New'));

        const badge = container.querySelector('mfp-badge');
        expect(badge).to.exist;
        expect(badge!.textContent).to.equal('New');
    });

    it('sets a prop that names an element property as that property', () => {
        render(React.createElement(MfpSwitch, { checked: true, label: 'Notifications' }));

        const el = container.querySelector('mfp-switch') as MfpSwitchElement;
        expect(el.checked).to.equal(true);
        expect(el.label).to.equal('Notifications');
    });

    it('calls onChange once, with the event, when the element dispatches change', () => {
        const calls: Event[] = [];
        render(React.createElement(MfpSwitch, { onChange: (e: Event) => calls.push(e) }));
        const el = container.querySelector('mfp-switch')!;

        el.dispatchEvent(
            new CustomEvent('change', { detail: { checked: true }, bubbles: true, composed: true }),
        );

        expect(calls).to.have.length(1);
        expect((calls[0] as CustomEvent).detail).to.deep.equal({ checked: true });
    });

    it('maps a prefixed kebab-case event to an onPascalCase prop (mfp-toggle to onMfpToggle)', () => {
        const calls: Event[] = [];
        render(React.createElement(MfpAccordionItem, { onMfpToggle: (e: Event) => calls.push(e) }));
        const el = container.querySelector('mfp-accordion-item') as MfpAccordionItemElement;

        el.dispatchEvent(new CustomEvent('mfp-toggle', { detail: { open: true }, bubbles: true }));

        expect(calls).to.have.length(1);
        expect((calls[0] as CustomEvent).detail).to.deep.equal({ open: true });
    });

    it('maps an unprefixed kebab-case event to an onPascalCase prop (step-click to onStepClick)', () => {
        const calls: Event[] = [];
        render(React.createElement(MfpStepper, { onStepClick: (e: Event) => calls.push(e) }));
        const el = container.querySelector('mfp-stepper')!;

        el.dispatchEvent(new CustomEvent('step-click', { detail: { index: 2 }, bubbles: true }));

        expect(calls).to.have.length(1);
        expect((calls[0] as CustomEvent).detail).to.deep.equal({ index: 2 });
    });

    it('stops calling a handler once its prop is removed', () => {
        const calls: Event[] = [];
        render(React.createElement(MfpSwitch, { onChange: (e: Event) => calls.push(e) }));
        render(React.createElement(MfpSwitch, {}));
        const el = container.querySelector('mfp-switch')!;

        el.dispatchEvent(new CustomEvent('change', { bubbles: true, composed: true }));

        expect(calls).to.have.length(0);
    });
});
