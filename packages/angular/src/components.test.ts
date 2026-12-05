// JIT compiler: the test templates below are compiled in the browser.
import '@angular/compiler';
import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { BrowserTestingModule, platformBrowserTesting } from '@angular/platform-browser/testing';
import { expect, oneEvent } from '@open-wc/testing';
import type { MfpAccordionItem } from '@mfp-design-system/accordion';
import type { MfpModal } from '@mfp-design-system/modal';
import type { MfpTab, MfpTabs } from '@mfp-design-system/tabs';
import {
    MFP_COMPONENTS,
    MfpAccordionItemComponent,
    MfpInputComponent,
    MfpModalComponent,
    MfpTabComponent,
    MfpTabPanelComponent,
    MfpTabsComponent,
} from './public-api.js';

TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting());

async function render<T>(host: new () => T): Promise<ComponentFixture<T>> {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
    const fx = TestBed.createComponent(host);
    fx.autoDetectChanges();
    await fx.whenStable();
    return fx;
}

function query<E extends HTMLElement>(fx: ComponentFixture<unknown>, selector: string): E {
    return (fx.nativeElement as HTMLElement).querySelector(selector) as E;
}

describe('Angular component wrappers', () => {
    describe('inputs', () => {
        @Component({
            imports: [MfpTabsComponent, MfpTabComponent, MfpTabPanelComponent],
            template: `
                <mfp-tabs [value]="selected()">
                    <mfp-tab slot="tab" value="a">A</mfp-tab>
                    <mfp-tab slot="tab" value="b">B</mfp-tab>
                    <mfp-tab-panel value="a">Panel A</mfp-tab-panel>
                    <mfp-tab-panel value="b">Panel B</mfp-tab-panel>
                </mfp-tabs>
            `,
        })
        class Host {
            selected = signal('b');
        }

        it('writes a bound input to the element property', async () => {
            const fx = await render(Host);
            const tabs = query<MfpTabs>(fx, 'mfp-tabs');
            expect(tabs.value).to.equal('b');

            fx.componentInstance.selected.set('a');
            await fx.whenStable();
            expect(tabs.value).to.equal('a');
        });

        it('renders projected tabs and selects the bound one', async () => {
            const fx = await render(Host);
            const tabs = query<MfpTabs>(fx, 'mfp-tabs');
            await tabs.updateComplete;
            const [first, second] = Array.from(tabs.querySelectorAll<MfpTab>('mfp-tab'));
            expect(first!.selected).to.equal(false);
            expect(second!.selected).to.equal(true);
        });
    });

    describe('events', () => {
        @Component({
            imports: [MfpTabsComponent, MfpAccordionItemComponent],
            template: `
                <mfp-tabs (change)="changes.push($event)" />
                <mfp-accordion-item label="Item" (mfpToggle)="toggles.push($event)">
                    Body
                </mfp-accordion-item>
            `,
        })
        class Host {
            changes: Event[] = [];
            toggles: Event[] = [];
        }

        it('runs a handler for an event with a DOM-style name once per dispatch', async () => {
            const fx = await render(Host);
            const event = new CustomEvent('change', {
                detail: { value: 'b' },
                bubbles: true,
                composed: true,
            });
            query(fx, 'mfp-tabs').dispatchEvent(event);
            expect(fx.componentInstance.changes).to.have.length(1);
            expect(fx.componentInstance.changes[0]).to.equal(event);
        });

        it('runs a handler for a kebab-case event through its camelCase output once per dispatch', async () => {
            const fx = await render(Host);
            const event = new CustomEvent('mfp-toggle', {
                detail: { open: true },
                bubbles: true,
                composed: true,
            });
            query<MfpAccordionItem>(fx, 'mfp-accordion-item').dispatchEvent(event);
            expect(fx.componentInstance.toggles).to.have.length(1);
            expect(fx.componentInstance.toggles[0]).to.equal(event);
        });
    });

    describe('modal', () => {
        @Component({
            imports: [MfpModalComponent],
            template: `
                <mfp-modal [open]="isOpen()" (close)="isOpen.set(false)">
                    <span slot="header">Title</span>
                    <p>Body</p>
                </mfp-modal>
            `,
        })
        class Host {
            isOpen = signal(false);
        }

        it('opens and closes the dialog from a bound input', async () => {
            const fx = await render(Host);
            const modal = query<MfpModal>(fx, 'mfp-modal');
            await modal.updateComplete;
            const dialog = modal.shadowRoot!.querySelector('dialog')!;
            expect(dialog.open).to.equal(false);

            fx.componentInstance.isOpen.set(true);
            await fx.whenStable();
            await modal.updateComplete;
            expect(dialog.open).to.equal(true);
            expect(modal.querySelector('p')!.textContent).to.equal('Body');

            const closed = oneEvent(modal, 'close');
            modal.close();
            await closed;
            await fx.whenStable();
            await modal.updateComplete;
            expect(fx.componentInstance.isOpen()).to.equal(false);
            expect(dialog.open).to.equal(false);
        });
    });

    it('MFP_COMPONENTS holds the wrappers for the non-form components', () => {
        expect(MFP_COMPONENTS).to.include(MfpTabsComponent);
        expect(MFP_COMPONENTS).to.include(MfpModalComponent);
        expect(MFP_COMPONENTS).not.to.include(MfpInputComponent);
    });
});
