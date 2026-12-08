// JIT compiler: the test templates below are compiled in the browser.
import '@angular/compiler';
import { Component, provideZonelessChangeDetection } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { BrowserTestingModule, platformBrowserTesting } from '@angular/platform-browser/testing';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { expect } from '@open-wc/testing';
import type { LitElement } from 'lit';
import {
    MfpCheckboxComponent,
    MfpDatePickerComponent,
    MfpInputComponent,
    MfpMultiSelectComponent,
    MfpRadioComponent,
    MfpRadioGroupComponent,
    MfpSelectComponent,
    MfpSwitchComponent,
    MfpTextareaComponent,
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

function query<E extends LitElement>(fx: ComponentFixture<unknown>, selector: string): E {
    return (fx.nativeElement as HTMLElement).querySelector(selector) as E;
}

/** The native control inside a component's shadow root. */
async function inner<N extends HTMLElement>(el: LitElement, selector: string): Promise<N> {
    await el.updateComplete;
    return el.shadowRoot!.querySelector(selector) as N;
}

/** Type into a native text control the way a user would. */
function type(native: HTMLInputElement | HTMLTextAreaElement, value: string): void {
    native.value = value;
    native.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
}

/** Focus then blur the native control, so focus leaves the component. */
function focusAndLeave(native: HTMLElement): void {
    native.focus();
    native.blur();
}

const TEXT_CONTROLS = [
    { tag: 'mfp-input', wrapper: MfpInputComponent, native: 'input' },
    { tag: 'mfp-textarea', wrapper: MfpTextareaComponent, native: 'textarea' },
] as const;

for (const { tag, wrapper, native } of TEXT_CONTROLS) {
    describe(`Angular <${tag}> value accessor`, () => {
        @Component({
            imports: [ReactiveFormsModule, wrapper],
            template: `<${tag} label="Name" [formControl]="control" />`,
        })
        class Host {
            control = new FormControl('hello', {
                nonNullable: true,
                validators: Validators.required,
            });
        }

        it('writes the initial model value to the element', async () => {
            const fx = await render(Host);
            const el = query<LitElement & { value: string }>(fx, tag);
            expect(el.value).to.equal('hello');
            expect((await inner<HTMLInputElement>(el, native)).value).to.equal('hello');
        });

        it('writes later model changes to the element', async () => {
            const fx = await render(Host);
            fx.componentInstance.control.setValue('changed');
            expect(query<LitElement & { value: string }>(fx, tag).value).to.equal('changed');
        });

        it('updates the model when the user types', async () => {
            const fx = await render(Host);
            type(await inner(query(fx, tag), native), 'typed');
            expect(fx.componentInstance.control.value).to.equal('typed');
        });

        it('runs validators against what the user typed', async () => {
            const fx = await render(Host);
            type(await inner(query(fx, tag), native), '');
            expect(fx.componentInstance.control.hasError('required')).to.equal(true);
        });

        it('marks the control touched when focus leaves', async () => {
            const fx = await render(Host);
            expect(fx.componentInstance.control.touched).to.equal(false);
            focusAndLeave(await inner(query(fx, tag), native));
            expect(fx.componentInstance.control.touched).to.equal(true);
        });

        it('disables and re-enables the element with the control', async () => {
            const fx = await render(Host);
            const el = query<LitElement & { disabled: boolean }>(fx, tag);
            fx.componentInstance.control.disable();
            expect(el.disabled).to.equal(true);
            fx.componentInstance.control.enable();
            expect(el.disabled).to.equal(false);
        });
    });
}

describe('Angular <mfp-input> inputs', () => {
    @Component({
        imports: [MfpInputComponent],
        template: `<mfp-input [label]="label" placeholder="Type here" [required]="true" />`,
    })
    class Host {
        label = 'Email';
    }

    it('forwards bound and static inputs to element properties', async () => {
        const fx = await render(Host);
        const el = query<LitElement & { label: string; placeholder: string; required: boolean }>(
            fx,
            'mfp-input',
        );
        expect(el.label).to.equal('Email');
        expect(el.placeholder).to.equal('Type here');
        expect(el.required).to.equal(true);
    });
});

describe('Angular <mfp-input> with ngModel', () => {
    @Component({
        imports: [FormsModule, MfpInputComponent],
        template: `<mfp-input label="Name" [(ngModel)]="name" />`,
    })
    class Host {
        name = 'start';
    }

    it('keeps a template-driven model in sync both ways', async () => {
        const fx = await render(Host);
        const el = query<LitElement & { value: string }>(fx, 'mfp-input');
        expect(el.value).to.equal('start');
        type(await inner(el, 'input'), 'next');
        expect(fx.componentInstance.name).to.equal('next');
    });
});

describe('Angular <mfp-select> value accessor', () => {
    @Component({
        imports: [ReactiveFormsModule, MfpSelectComponent],
        template: `
            <mfp-select label="Color" [formControl]="control">
                <option value="red">Red</option>
                <option value="blue">Blue</option>
            </mfp-select>
        `,
    })
    class Host {
        control = new FormControl('blue', { nonNullable: true });
    }

    it('selects the option matching the model value', async () => {
        const fx = await render(Host);
        const select = await inner<HTMLSelectElement>(query(fx, 'mfp-select'), 'select');
        expect(select.value).to.equal('blue');
    });

    it('updates the model when the user picks an option', async () => {
        const fx = await render(Host);
        const select = await inner<HTMLSelectElement>(query(fx, 'mfp-select'), 'select');
        select.value = 'red';
        select.dispatchEvent(new Event('change'));
        expect(fx.componentInstance.control.value).to.equal('red');
    });
});

describe('Angular <mfp-multi-select> value accessor', () => {
    @Component({
        imports: [ReactiveFormsModule, MfpMultiSelectComponent],
        template: `
            <mfp-multi-select label="Frameworks" [formControl]="control">
                <option value="lit">Lit</option>
                <option value="vue">Vue</option>
                <option value="react">React</option>
            </mfp-multi-select>
        `,
    })
    class Host {
        control = new FormControl<string[]>(['vue'], { nonNullable: true });
    }

    it('shows the values in the model as chips', async () => {
        const fx = await render(Host);
        const el = query(fx, 'mfp-multi-select');
        await el.updateComplete;
        const chips = [...el.shadowRoot!.querySelectorAll('.chip-label')].map((c) =>
            c.textContent!.trim(),
        );
        expect(chips).to.deep.equal(['Vue']);
    });

    it('updates the model when the user picks an option', async () => {
        const fx = await render(Host);
        const el = query(fx, 'mfp-multi-select');
        await inner<HTMLButtonElement>(el, '.trigger').then((t) => t.click());
        await el.updateComplete;
        el.shadowRoot!.querySelector<HTMLElement>('[role="option"]')!.click();
        expect(fx.componentInstance.control.value).to.deep.equal(['vue', 'lit']);
    });

    it('disables the element when the control is disabled', async () => {
        const fx = await render(Host);
        fx.componentInstance.control.disable();
        await fx.whenStable();
        const el = query<LitElement & { disabled: boolean }>(fx, 'mfp-multi-select');
        expect(el.disabled).to.equal(true);
    });
});

describe('Angular <mfp-date-picker> value accessor', () => {
    @Component({
        imports: [ReactiveFormsModule, MfpDatePickerComponent],
        template: `<mfp-date-picker label="Start" [formControl]="control" />`,
    })
    class Host {
        control = new FormControl('2026-12-04', { nonNullable: true });
    }

    it('writes the model value to the element', async () => {
        const fx = await render(Host);
        expect(query<LitElement & { value: string }>(fx, 'mfp-date-picker').value).to.equal(
            '2026-12-04',
        );
    });

    it('reads the element value when it emits change', async () => {
        const fx = await render(Host);
        const el = query<LitElement & { value: string }>(fx, 'mfp-date-picker');
        el.value = '2027-01-15';
        el.dispatchEvent(new CustomEvent('change', { bubbles: true, composed: true }));
        expect(fx.componentInstance.control.value).to.equal('2027-01-15');
    });
});

const BOOLEAN_CONTROLS = [
    { tag: 'mfp-checkbox', wrapper: MfpCheckboxComponent },
    { tag: 'mfp-switch', wrapper: MfpSwitchComponent },
] as const;

for (const { tag, wrapper } of BOOLEAN_CONTROLS) {
    describe(`Angular <${tag}> value accessor`, () => {
        @Component({
            imports: [ReactiveFormsModule, wrapper],
            template: `<${tag} label="Agree" [formControl]="control" />`,
        })
        class Host {
            control = new FormControl(false, {
                nonNullable: true,
                validators: Validators.requiredTrue,
            });
        }

        it('writes the model value to checked', async () => {
            const fx = await render(Host);
            const el = query<LitElement & { checked: boolean }>(fx, tag);
            expect(el.checked).to.equal(false);
            fx.componentInstance.control.setValue(true);
            expect(el.checked).to.equal(true);
        });

        it('updates the model and validity when the user clicks', async () => {
            const fx = await render(Host);
            expect(fx.componentInstance.control.valid).to.equal(false);
            (await inner<HTMLInputElement>(query(fx, tag), 'input')).click();
            expect(fx.componentInstance.control.value).to.equal(true);
            expect(fx.componentInstance.control.valid).to.equal(true);
        });

        it('marks the control touched when focus leaves', async () => {
            const fx = await render(Host);
            focusAndLeave(await inner(query(fx, tag), 'input'));
            expect(fx.componentInstance.control.touched).to.equal(true);
        });

        it('disables the element with the control', async () => {
            const fx = await render(Host);
            fx.componentInstance.control.disable();
            expect(query<LitElement & { disabled: boolean }>(fx, tag).disabled).to.equal(true);
        });
    });
}

describe('Angular <mfp-radio> value accessor', () => {
    @Component({
        imports: [ReactiveFormsModule, MfpRadioComponent],
        template: `
            <mfp-radio name="size" value="sm" label="Small" [formControl]="control" />
            <mfp-radio name="size" value="lg" label="Large" [formControl]="control" />
        `,
    })
    class Host {
        control = new FormControl('sm', { nonNullable: true });
    }

    function radios(fx: ComponentFixture<Host>): (LitElement & { checked: boolean })[] {
        return [
            ...(fx.nativeElement as HTMLElement).querySelectorAll('mfp-radio'),
        ] as (LitElement & {
            checked: boolean;
        })[];
    }

    it('checks only the radio whose value matches the model', async () => {
        const fx = await render(Host);
        expect(radios(fx).map((r) => r.checked)).to.deep.equal([true, false]);
        fx.componentInstance.control.setValue('lg');
        expect(radios(fx).map((r) => r.checked)).to.deep.equal([false, true]);
    });

    it('sets the model to the clicked radio value', async () => {
        const fx = await render(Host);
        (await inner<HTMLInputElement>(radios(fx)[1]!, 'input')).click();
        expect(fx.componentInstance.control.value).to.equal('lg');
        expect(radios(fx).map((r) => r.checked)).to.deep.equal([false, true]);
    });

    it('disables every radio with the control', async () => {
        const fx = await render(Host);
        fx.componentInstance.control.disable();
        expect(
            radios(fx).map((r) => (r as unknown as { disabled: boolean }).disabled),
        ).to.deep.equal([true, true]);
    });
});

describe('Angular <mfp-radio-group> value accessor', () => {
    @Component({
        imports: [ReactiveFormsModule, MfpRadioGroupComponent],
        template: `
            <mfp-radio-group name="size" label="Size" [formControl]="control">
                <mfp-radio value="sm" label="Small"></mfp-radio>
                <mfp-radio value="lg" label="Large"></mfp-radio>
            </mfp-radio-group>
        `,
    })
    class Host {
        control = new FormControl('sm', { nonNullable: true });
    }

    type Group = LitElement & { value: string; disabled: boolean };

    function radios(fx: ComponentFixture<Host>): (LitElement & { checked: boolean })[] {
        return [
            ...(fx.nativeElement as HTMLElement).querySelectorAll('mfp-radio'),
        ] as (LitElement & {
            checked: boolean;
        })[];
    }

    it('writes the initial model value to the group', async () => {
        const fx = await render(Host);
        const group = query<Group>(fx, 'mfp-radio-group');
        await group.updateComplete;
        expect(group.value).to.equal('sm');
        expect(radios(fx).map((r) => r.checked)).to.deep.equal([true, false]);
    });

    it('writes later model changes to the group', async () => {
        const fx = await render(Host);
        fx.componentInstance.control.setValue('lg');
        const group = query<Group>(fx, 'mfp-radio-group');
        await group.updateComplete;
        expect(group.value).to.equal('lg');
        expect(radios(fx).map((r) => r.checked)).to.deep.equal([false, true]);
    });

    it('sets the model to the clicked radio value', async () => {
        const fx = await render(Host);
        (await inner<HTMLInputElement>(radios(fx)[1]!, 'input')).click();
        expect(fx.componentInstance.control.value).to.equal('lg');
    });

    it('marks the control touched when focus leaves', async () => {
        const fx = await render(Host);
        expect(fx.componentInstance.control.touched).to.equal(false);
        focusAndLeave(await inner(radios(fx)[0]!, 'input'));
        expect(fx.componentInstance.control.touched).to.equal(true);
    });

    it('disables and re-enables the group with the control', async () => {
        const fx = await render(Host);
        const group = query<Group>(fx, 'mfp-radio-group');
        fx.componentInstance.control.disable();
        expect(group.disabled).to.equal(true);
        fx.componentInstance.control.enable();
        expect(group.disabled).to.equal(false);
    });
});

describe('Angular form controls accessibility', () => {
    @Component({
        imports: [ReactiveFormsModule, MfpInputComponent, MfpSelectComponent, MfpCheckboxComponent],
        template: `
            <mfp-input label="Name" [formControl]="name" />
            <mfp-select label="Color" [formControl]="color">
                <option value="red">Red</option>
                <option value="blue">Blue</option>
            </mfp-select>
            <mfp-checkbox label="Agree" [formControl]="agree" />
        `,
    })
    class Host {
        name = new FormControl('Ada', { nonNullable: true });
        color = new FormControl('blue', { nonNullable: true });
        agree = new FormControl(false, { nonNullable: true });
    }

    it('passes axe for controls bound through the value accessors', async () => {
        const fx = await render(Host);
        await query(fx, 'mfp-select').updateComplete;
        await expect(fx.nativeElement as HTMLElement).to.be.accessible();
    });
});
